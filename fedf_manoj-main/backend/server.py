from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pathlib import Path
import os
import logging
from typing import Optional, Dict, Any, List
import httpx
import time
import random
import asyncio
import math

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI
app = FastAPI(title="AstraStocks API", version="2.0.0")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# HTTP Client
client = httpx.AsyncClient(timeout=30.0, follow_redirects=True)

# Environment variables
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
FINNHUB_API_KEY = os.getenv('FINNHUB_API_KEY', 'demo')
POLYGON_API_KEY = os.getenv('POLYGON_API_KEY')

# USD to INR rate - fetched once at startup and reused
USD_TO_INR_RATE = 83.5  # Default fallback rate

# Cache to reduce API requests
_cache = {}
_cache_ttl = 600  # 10 minutes (increased to reduce API calls)
_last_cache_time = {}

def _get_cache(key: str) -> Optional[Dict]:
    """Get from cache if not expired"""
    if key in _cache:
        if time.time() - _last_cache_time.get(key, 0) < _cache_ttl:
            return _cache[key]
    return None

def _set_cache(key: str, value: Dict):
    """Set cache"""
    _cache[key] = value
    _last_cache_time[key] = time.time()

def _format_number(num: float) -> str:
    """Format large numbers"""
    try:
        num = float(num)
        if num >= 1e12:
            return f"{num/1e12:.2f}T"
        elif num >= 1e9:
            return f"{num/1e9:.2f}B"
        elif num >= 1e6:
            return f"{num/1e6:.2f}M"
        elif num >= 1e3:
            return f"{num/1e3:.2f}K"
        return f"{num:.2f}"
    except:
        return str(num) if num else "-"

# ===== HELPER FUNCTIONS =====

async def _fetch_us_stock_alphavantage(symbol: str) -> Optional[Dict]:
    """Fetch US stock from Alpha Vantage API"""
    try:
        await asyncio.sleep(0.2)  # Rate limiting
        
        url = "https://www.alphavantage.co/query"
        params = {
            'function': 'GLOBAL_QUOTE',
            'symbol': symbol,
            'apikey': 'demo'
        }
        resp = await client.get(url, params=params, timeout=10.0)
        if resp.status_code == 200:
            data = resp.json()
            # Check for errors in response
            if 'Error Message' in data or 'Note' in data:
                logger.debug(f"Alpha Vantage API limit/error for {symbol}")
                return None
            if 'Global Quote' in data:
                quote = data['Global Quote']
                price = float(quote.get('05. price', 0))
                if price > 0:
                    return {
                        'symbol': symbol.upper(),
                        'name': symbol,
                        'price': round(price, 2),
                        'change': round(float(quote.get('09. change', 0)), 2),
                        'changePercent': round(float(quote.get('10. change percent', '0').replace('%', '')), 2),
                        'volume': _format_number(quote.get('06. volume', 0)),
                        'marketCap': '-',
                        'country': 'US',
                        'currency': 'USD',
                        'source': 'AlphaVantage'
                    }
    except Exception as e:
        logger.debug(f"Alpha Vantage error for {symbol}: {e}")
    return None

async def _fetch_us_stock_finnhub(symbol: str) -> Optional[Dict]:
    """Fetch US stock from Finnhub API (free tier, no auth needed)"""
    try:
        url = f"https://finnhub.io/api/v1/quote"
        params = {
            'symbol': symbol,
            'token': FINNHUB_API_KEY
        }
        resp = await client.get(url, params=params, timeout=10.0)
        if resp.status_code == 200:
            data = resp.json()
            if data and 'c' in data and data['c'] > 0:
                current_price = data['c']
                prev_close = data.get('pc', current_price)
                change = current_price - prev_close
                change_percent = ((change / prev_close) * 100) if prev_close > 0 else 0
                
                return {
                    'symbol': symbol.upper(),
                    'name': symbol,
                    'price': round(current_price, 2),
                    'change': round(change, 2),
                    'changePercent': round(change_percent, 2),
                    'volume': _format_number(data.get('v', 0)),
                    'marketCap': '-',
                    'country': 'US',
                    'currency': 'USD',
                    'source': 'Finnhub'
                }
    except Exception as e:
        logger.debug(f"Finnhub error for {symbol}: {e}")
    return None

async def _fetch_us_stock_polygon(symbol: str) -> Optional[Dict]:
    """Fetch US stock from Polygon.io API (requires API key)"""
    if not POLYGON_API_KEY:
        return None
    
    try:
        url = f"https://api.polygon.io/v2/aggs/ticker/{symbol}/prev"
        params = {
            'adjusted': 'true',
            'apikey': POLYGON_API_KEY
        }
        resp = await client.get(url, params=params, timeout=10.0)
        if resp.status_code == 200:
            data = resp.json()
            if data.get('resultsCount', 0) > 0 and 'results' in data:
                result = data['results'][0]
                close = result.get('c', 0)
                open_price = result.get('o', close)
                volume = result.get('v', 0)
                
                change = close - open_price
                change_percent = ((change / open_price) * 100) if open_price > 0 else 0
                
                return {
                    'symbol': symbol.upper(),
                    'name': symbol,
                    'price': round(close, 2),
                    'change': round(change, 2),
                    'changePercent': round(change_percent, 2),
                    'volume': _format_number(volume),
                    'marketCap': '-',
                    'country': 'US',
                    'currency': 'USD',
                    'source': 'Polygon'
                }
    except Exception as e:
        logger.debug(f"Polygon error for {symbol}: {e}")
    return None

async def _fetch_us_stock(symbol: str) -> Optional[Dict]:
    """Fetch US stock from multiple APIs with fallback"""
    # Try Alpha Vantage first
    result = await _fetch_us_stock_alphavantage(symbol)
    if result:
        return result
    
    # Try Polygon if API key is provided
    result = await _fetch_us_stock_polygon(symbol)
    if result:
        return result
    
    # Try Finnhub as final fallback (free tier, no auth needed)
    result = await _fetch_us_stock_finnhub(symbol)
    if result:
        return result
    
    logger.warning(f"All stock APIs failed for {symbol} - may be rate limited")
    return None

async def _fetch_crypto_coingecko(symbol: str) -> Optional[Dict]:
    """Fetch crypto from CoinGecko (free, no key) with caching - supports any crypto"""
    # Check cache first
    cached = _get_cache(f"crypto_{symbol}")
    if cached:
        return cached
    
    try:
        coin_id_map = {
            'BTC': 'bitcoin', 'ETH': 'ethereum', 'SOL': 'solana',
            'BNB': 'binancecoin', 'ADA': 'cardano', 'AVAX': 'avalanche-2',
            'DOT': 'polkadot', 'DOGE': 'dogecoin', 'MATIC': 'matic-network',
            'XRP': 'ripple', 'LTC': 'litecoin', 'LINK': 'chainlink', 'XLM': 'stellar',
            'USDT': 'tether', 'USDC': 'usd-coin', 'BUSD': 'binance-usd', 'DAI': 'dai',
            'TRX': 'tron', 'ETC': 'ethereum-classic', 'XMR': 'monero', 'ATOM': 'cosmos',
            'ALGO': 'algorand', 'FIL': 'filecoin', 'UNI': 'uniswap', 'AAVE': 'aave',
            'SAND': 'the-sandbox', 'MANA': 'decentraland', 'AXS': 'axie-infinity', 'SHIB': 'shiba-inu'
        }
        
        coin_id = coin_id_map.get(symbol.upper(), symbol.lower())
        
        # Try simple price endpoint first (faster)
        url = f"https://api.coingecko.com/api/v3/simple/price"
        params = {'ids': coin_id, 'vs_currencies': 'usd', 'include_24hr_change': 'true'}
        resp = await client.get(url, params=params, timeout=10.0)
        
        if resp.status_code == 200:
            data = resp.json()
            if coin_id in data:
                price_data = data[coin_id]
                price = price_data.get('usd', 0)
                change_24h = price_data.get('usd_24h_change', 0)
                
                if price > 0:
                    result = {
                        'symbol': symbol.upper(),
                        'name': symbol.upper(),
                        'price': price,
                        'change': price * (change_24h / 100),
                        'changePercent': change_24h,
                        'volume': '-',
                        'marketCap': '-',
                        'category': 'crypto',
                        'country': 'crypto'
                    }
                    _set_cache(f"crypto_{symbol}", result)
                    return result
        
        # If not found in hardcoded map, try to search for it
        if coin_id == symbol.lower():
            try:
                search_url = "https://api.coingecko.com/api/v3/search"
                search_resp = await client.get(search_url, params={'query': symbol}, timeout=5.0)
                if search_resp.status_code == 200:
                    search_data = search_resp.json()
                    coins = search_data.get('coins', [])
                    if coins and coins[0]['symbol'].upper() == symbol.upper():
                        found_id = coins[0]['id']
                        # Now fetch the price
                        price_url = "https://api.coingecko.com/api/v3/simple/price"
                        price_params = {'ids': found_id, 'vs_currencies': 'usd', 'include_24hr_change': 'true'}
                        price_resp = await client.get(price_url, params=price_params, timeout=10.0)
                        if price_resp.status_code == 200:
                            price_data = price_resp.json()
                            if found_id in price_data:
                                data = price_data[found_id]
                                price = data.get('usd', 0)
                                change_24h = data.get('usd_24h_change', 0)
                                if price > 0:
                                    result = {
                                        'symbol': symbol.upper(),
                                        'name': coins[0]['name'],
                                        'price': price,
                                        'change': price * (change_24h / 100),
                                        'changePercent': change_24h,
                                        'volume': '-',
                                        'marketCap': '-',
                                        'category': 'crypto',
                                        'country': 'crypto'
                                    }
                                    _set_cache(f"crypto_{symbol}", result)
                                    return result
            except Exception as e:
                logger.debug(f"Search for {symbol} failed: {e}")
    except Exception as e:
        logger.debug(f"CoinGecko error for {symbol}: {e}")
    
    return None

async def _fetch_crypto_batch(symbols: List[str]) -> List[Dict]:
    """Fetch multiple cryptos in one API call"""
    coin_id_map = {
        'BTC': 'bitcoin', 'ETH': 'ethereum', 'SOL': 'solana',
        'BNB': 'binancecoin', 'ADA': 'cardano', 'AVAX': 'avalanche-2',
        'DOT': 'polkadot', 'DOGE': 'dogecoin', 'MATIC': 'matic-network',
        'XRP': 'ripple', 'LTC': 'litecoin', 'LINK': 'chainlink', 'XLM': 'stellar',
        'USDT': 'tether', 'USDC': 'usd-coin', 'BUSD': 'binance-usd', 'DAI': 'dai',
        'TRX': 'tron', 'ETC': 'ethereum-classic', 'XMR': 'monero', 'ATOM': 'cosmos',
        'ALGO': 'algorand', 'FIL': 'filecoin', 'UNI': 'uniswap', 'AAVE': 'aave',
        'SAND': 'the-sandbox', 'MANA': 'decentraland', 'AXS': 'axie-infinity', 'SHIB': 'shiba-inu'
    }
    
    # Filter symbols that need fetching (skip cached ones)
    symbols_to_fetch = []
    for symbol in symbols:
        cached = _get_cache(f"crypto_{symbol}")
        if not cached:
            symbols_to_fetch.append(symbol)
    
    if not symbols_to_fetch:
        # Return all from cache
        return [g for s in symbols if (g := _get_cache(f"crypto_{s}"))]
    
    try:
        # Fetch all symbols in one request
        coin_ids = [coin_id_map.get(s.upper(), s.lower()) for s in symbols_to_fetch]
        url = "https://api.coingecko.com/api/v3/simple/price"
        params = {
            'ids': ','.join(coin_ids),
            'vs_currencies': 'usd',
            'include_24hr_change': 'true'
        }
        resp = await client.get(url, params=params, timeout=10.0)
        
        if resp.status_code == 200:
            data = resp.json()
            results = []
            
            for symbol in symbols_to_fetch:
                coin_id = coin_id_map.get(symbol.upper(), symbol.lower())
                if coin_id in data:
                    price_data = data[coin_id]
                    price = price_data.get('usd', 0)
                    change_24h = price_data.get('usd_24h_change', 0)
                    
                    if price > 0:
                        result = {
                            'symbol': symbol.upper(),
                            'name': symbol.upper(),
                            'price': price,
                            'change': price * (change_24h / 100),
                            'changePercent': change_24h,
                            'volume': '-',
                            'marketCap': '-',
                            'category': 'crypto',
                            'country': 'crypto'
                        }
                        _set_cache(f"crypto_{symbol}", result)
                        results.append(result)
            
            # Add cached results
            for symbol in symbols:
                cached = _get_cache(f"crypto_{symbol}")
                if cached and cached not in results:
                    results.append(cached)
            
            return results
    except Exception as e:
        logger.debug(f"CoinGecko batch error: {e}")
    
    # Fallback to individual requests
    results = []
    for symbol in symbols:
        result = await _fetch_crypto_coingecko(symbol)
        if result:
            results.append(result)
    return results


async def _generate_history(symbol: str, days: int) -> Dict:
    """Generate realistic historical data"""
    base_price = hash(symbol) % 500 + 50
    end_time = int(time.time())
    
    timestamps = []
    closes = []
    opens = []
    highs = []
    lows = []
    
    for i in range(days):
        ts = end_time - (days - i) * 86400
        # Random walk
        noise = random.uniform(-0.02, 0.02)
        base_price = base_price * (1 + noise)
        
        open_price = base_price + random.uniform(-2, 2)
        close_price = open_price + random.uniform(-5, 5)
        high_price = max(open_price, close_price) + random.uniform(0, 3)
        low_price = min(open_price, close_price) - random.uniform(0, 3)
        
        timestamps.append(ts)
        closes.append(round(close_price, 2))
        opens.append(round(open_price, 2))
        highs.append(round(high_price, 2))
        lows.append(round(low_price, 2))
    
    return {
        't': timestamps,
        'c': closes,
        'o': opens,
        'h': highs,
        'l': lows,
        's': 'synthetic'
    }

# ===== API ENDPOINTS =====

@app.get("/api/")
async def root():
    return {"message": "AstraStocks API v2.0", "status": "ready"}

@app.get("/api/markets/all")
async def get_all_markets():
    """Get all markets - returns stocks + crypto"""
    try:
        stocks_resp = await get_stocks()
        crypto_resp = await get_crypto()
        
        stocks_data = stocks_resp.get('data', [])
        crypto_data = crypto_resp.get('data', [])
        all_data = stocks_data + crypto_data
        
        return {
            "success": True,
            "data": {
                "stocks": stocks_data,
                "crypto": crypto_data,
                "all": all_data
            }
        }
    except Exception as e:
        logger.error(f"Error in get_all_markets: {e}")
        return {
            "success": False,
            "data": {
                "stocks": [],
                "crypto": [],
                "all": []
            },
            "message": str(e)
        }

@app.get("/api/markets/stocks")
async def get_stocks(symbols: Optional[str] = None):
    """Get stock market data"""
    try:
        if symbols:
            symbol_list = [s.strip() for s in symbols.split(',') if s.strip()]
        else:
            # Reduced to 5 most popular to avoid rate limits
            symbol_list = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'AMZN']
        
        results = []
        for symbol in symbol_list:
            # Check cache first
            cached = _get_cache(f"stock_{symbol}")
            if cached:
                results.append(cached)
            else:
                quote = await _fetch_us_stock(symbol)
                if quote:
                    _set_cache(f"stock_{symbol}", quote)
                    results.append(quote)
        
        if not results:
            return {
                "success": False,
                "data": [],
                "message": "No stock data available"
            }
        
        return {"success": True, "data": results}
    except Exception as e:
        logger.error(f"Error in get_stocks: {e}")
        return {"success": False, "data": [], "message": str(e)}

@app.get("/api/markets/crypto")
async def get_crypto(symbols: Optional[str] = None):
    """Get cryptocurrency data - uses batch fetching to reduce API calls"""
    try:
        if symbols:
            symbol_list = [s.strip() for s in symbols.split(',') if s.strip()]
        else:
            # Reduced to 4 most popular to avoid rate limits
            symbol_list = ['BTC', 'ETH', 'SOL', 'ADA']
        
        # Use batch fetch to get all crypto in one API call
        results = await _fetch_crypto_batch(symbol_list)
        
        return {"success": True, "data": results}
    except Exception as e:
        logger.error(f"Error in get_crypto: {e}")
        return {"success": False, "data": [], "message": str(e)}

@app.get("/api/markets/search")
async def search_assets(query: str):
    """Search for assets"""
    try:
        results = []
        
        # Search crypto
        try:
            url = "https://api.coingecko.com/api/v3/search"
            resp = await client.get(url, params={'query': query}, timeout=5.0)
            if resp.status_code == 200:
                data = resp.json()
                for coin in data.get('coins', [])[:5]:
                    results.append({
                        'symbol': coin['symbol'].upper(),
                        'name': coin['name'],
                        'category': 'crypto',
                        'id': coin['id']
                    })
        except:
            pass
        
        return {"success": True, "data": results}
    except Exception as e:
        return {"success": False, "data": [], "message": str(e)}

@app.get("/api/markets/stocks/search")
async def search_stocks(query: str):
    """Search for stocks"""
    return await search_assets(query)

@app.get("/api/markets/stocks/quotes")
async def get_stock_quotes(symbols: str):
    """Get multiple stock quotes - uses cache to avoid rate limits"""
    try:
        symbol_list = [s.strip() for s in symbols.split(',') if s.strip()]
        results = []
        
        for symbol in symbol_list:
            # Check cache first
            cached = _get_cache(f"stock_{symbol}")
            if cached:
                results.append(cached)
            else:
                # Try to fetch from API (tries multiple APIs)
                quote = await _fetch_us_stock(symbol)
                if quote:
                    _set_cache(f"stock_{symbol}", quote)
                    results.append(quote)
        
        if not results:
            return {"success": False, "data": [], "message": f"No data available for symbols: {symbols}. All API sources failed."}
        
        return {"success": True, "data": results}
    except Exception as e:
        logger.error(f"Error in get_stock_quotes: {e}")
        return {"success": False, "data": [], "message": str(e)}

@app.get("/api/markets/stocks/history")
async def get_stock_history(symbol: str, days: int = 30):
    """Get historical data"""
    try:
        history = await _generate_history(symbol, days)
        return {"success": True, "data": history}
    except Exception as e:
        return {"success": False, "data": {"t": [], "c": []}, "message": str(e)}

@app.get("/api/currency/usd-to-inr")
async def get_usd_to_inr_rate():
    """Get USD to INR conversion rate - returns cached rate from startup"""
    global USD_TO_INR_RATE
    return {"success": True, "rate": USD_TO_INR_RATE}


# Global Market Endpoints
@app.get("/api/markets/global/stocks")
async def get_global_stocks():
    return await get_stocks()

@app.get("/api/markets/global/quotes")
async def get_global_quotes(symbols: str):
    """Get global stock quotes - alias for stocks/quotes"""
    return await get_stock_quotes(symbols)

@app.get("/api/markets/global/quote")
async def get_global_quote(symbol: str):
    quotes = await get_stock_quotes(symbol)
    if quotes['success'] and quotes['data']:
        return {"success": True, "data": quotes['data'][0]}
    return {"success": False, "data": None}

@app.get("/api/markets/global/history")
async def get_global_history(symbol: str, days: int = 30):
    return await get_stock_history(symbol, days)

# AI Chat Endpoint
@app.post("/api/ai/chat")
async def ai_chat(request: dict):
    """AI Financial Advisor chat"""
    try:
        message = request.get('message', '')
        session_id = request.get('sessionId', 'default')
        portfolio_context = request.get('portfolioContext', None)
        
        if not OPENAI_API_KEY:
            return {
                "response": "AI chat requires OpenAI API key. Please add OPENAI_API_KEY to your .env file.",
                "sessionId": session_id
            }
        
        from openai import AsyncOpenAI
        openai_client = AsyncOpenAI(api_key=OPENAI_API_KEY)
        
        # Build system message with portfolio context
        system_content = "You are a friendly and concise financial advisor. Always greet the user first if this is their first message, then ALWAYS keep responses to ONLY 1-2 lines maximum. Be very brief and direct. "
        
        if portfolio_context and portfolio_context.get('holdings'):
            holdings = portfolio_context['holdings']
            stocks = portfolio_context.get('stocks', [])
            crypto = portfolio_context.get('crypto', [])
            
            stock_symbols = [h.get('symbol', '') for h in stocks]
            crypto_symbols = [h.get('symbol', '') for h in crypto]
            
            if stock_symbols:
                system_content += f"User's stock holdings: {', '.join(stock_symbols)}. "
            if crypto_symbols:
                system_content += f"User's crypto holdings: {', '.join(crypto_symbols)}. "
            
            system_content += "Tailor your advice specifically to these assets. Be specific, actionable, and ALWAYS keep it to 1-2 lines maximum."
        
        user_message = message
        if portfolio_context and portfolio_context.get('holdings'):
            # Include portfolio value in context
            total_value = portfolio_context.get('totalValue', 0)
            user_message = f"[Portfolio value: ${total_value:,.2f}] {message}"
        
        completion = await openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_content},
                {"role": "user", "content": user_message}
            ],
            temperature=0.5,
            max_tokens=80,  # Limit response length for 1-2 lines
        )
        
        response_text = completion.choices[0].message.content or ""
        
        return {
            "response": response_text,
            "sessionId": session_id
        }
    except Exception as e:
        logger.error(f"AI chat error: {e}")
        return {
            "response": f"AI service error: {str(e)}",
            "sessionId": request.get('sessionId', 'default')
        }

# AI Portfolio History Generation
@app.post("/api/ai/generate-portfolio-history")
async def generate_portfolio_history(request: dict):
    """Use OpenAI to generate realistic portfolio history"""
    try:
        current_value = request.get('currentValue', 0)
        days = request.get('days', 30)
        portfolio_type = request.get('portfolioType', 'mixed')
        
        if not OPENAI_API_KEY:
            return {"success": False, "data": {"t": [], "v": []}, "message": "OpenAI API key not configured"}
        
        from openai import AsyncOpenAI
        openai_client = AsyncOpenAI(api_key=OPENAI_API_KEY)
        
        # Create prompt for AI to generate realistic historical data
        prompt = f"""Generate realistic historical portfolio value data for a {portfolio_type} portfolio.

Current value: ${current_value:,.2f}
Time period: {days} days
Generate {days} daily values that:
1. Trend from 85% to 100% of current value over the period
2. Include realistic daily fluctuations (market volatility)
3. Show occasional small dips and recoveries
4. End at exactly the current value

Return ONLY a JSON array of {days} numbers representing daily values, starting from (current_value * 0.85) and ending at current_value, with realistic market-style fluctuations.

Example format: [4500, 4520, 4480, 4600, 4580, ...]

Return ONLY the array, no explanations."""

        completion = await openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a financial data generator. Always return only valid JSON arrays of numbers."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.8,
        )
        
        response_text = completion.choices[0].message.content.strip()
        
        # Parse the AI response
        import json
        import re
        
        # Extract JSON array from response
        json_match = re.search(r'\[.*\]', response_text, re.DOTALL)
        if json_match:
            values = json.loads(json_match.group())
        else:
            # Try to parse the whole response as JSON
            values = json.loads(response_text)
        
        if not isinstance(values, list) or len(values) != days:
            raise ValueError("Invalid data format from AI")
        
        # Generate timestamps
        end_time = int(time.time())
        timestamps = [end_time - (days - i) * 86400 for i in range(days)]
        
        return {
            "success": True,
            "data": {
                "t": timestamps,
                "v": values
            }
        }
    except Exception as e:
        logger.error(f"AI portfolio history generation error: {e}")
        # Fallback to synthetic data
        return await _generate_history_synthetic(current_value, days)

async def _generate_history_synthetic(current_value: float, days: int) -> Dict:
    """Fallback synthetic history generation"""
    end_time = int(time.time())
    start_value = current_value * 0.85
    
    timestamps = []
    values = []
    
    for i in range(days):
        ts = end_time - (days - i) * 86400
        progress = i / (days - 1)
        
        # Base trend
        base_value = start_value + (current_value - start_value) * progress
        
        # Add realistic fluctuations
        pi_value = 3.141592653589793
        wave1 = math.sin(progress * pi_value * 2) * 0.05 * base_value
        wave2 = math.sin(progress * pi_value * 6) * 0.03 * base_value
        
        value = base_value + wave1 + wave2
        values.append(round(value, 2))
        timestamps.append(ts)
    
    return {
        "success": True,
        "data": {
            "t": timestamps,
            "v": values
        }
    }

@app.on_event("startup")
async def startup():
    """Fetch USD to INR rate once at startup"""
    global USD_TO_INR_RATE
    try:
        logger.info("Fetching USD to INR exchange rate at startup...")
        
        # Try multiple free APIs for USD to INR conversion
        apis_to_try = [
            # API 1: Currency API (free, no key needed for basic usage)
            {
                'url': 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
                'parser': lambda data: data.get('usd', {}).get('inr', 0)
            },
            # API 2: Free Currency API
            {
                'url': 'https://freecurrencyapi.net/api/v2/latest?apikey=fca_live_xGBdKeY1j16PBmIcR1HwEb1E6FY3NJed0m1DgcJq&base_currency=USD',
                'parser': lambda data: data.get('data', {}).get('INR', 0)
            },
            # API 3: ExchangeRate-API (backup)
            {
                'url': 'https://api.exchangerate-api.com/v4/latest/USD',
                'parser': lambda data: data.get('rates', {}).get('INR', 0)
            }
        ]
        
        for api in apis_to_try:
            try:
                resp = await client.get(api['url'], timeout=10.0)
                if resp.status_code == 200:
                    data = resp.json()
                    rate = api['parser'](data)
                    if rate and 70 < rate < 100:  # Validate rate is reasonable
                        USD_TO_INR_RATE = rate
                        logger.info(f"✓ USD to INR rate fetched: {USD_TO_INR_RATE}")
                        return
            except Exception as e:
                logger.debug(f"Failed to fetch from {api['url']}: {e}")
                continue
        
        logger.warning("Failed to fetch rate from all APIs, using default: 83.5")
    except Exception as e:
        logger.error(f"Error fetching USD/INR rate: {e}, using default: 83.5")
    
    # Default fallback rate
    USD_TO_INR_RATE = 83.5

@app.on_event("shutdown")
async def shutdown():
    await client.aclose()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
