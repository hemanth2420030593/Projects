import React, { useState, useEffect } from 'react';

const ApiTest: React.FC = () => {
    const [employeeData, setEmployeeData] = useState(null);
    const [payrollData, setPayrollData] = useState(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const TEST_USER_ID = 2;
    const API_BASE = 'http://localhost:8080/api';

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Fetch Employee Details (for cards)
                const employeeResponse = await fetch(`${API_BASE}/employees/${TEST_USER_ID}`);
                const employeeJson = await employeeResponse.json();
                
                if (!employeeResponse.ok) {
                    throw new Error(`Employee Fetch Failed: ${employeeResponse.status} - ${JSON.stringify(employeeJson)}`);
                }
                setEmployeeData(employeeJson);

                // 2. Fetch Payroll History (for table)
                const payrollResponse = await fetch(`${API_BASE}/payroll/employee/${TEST_USER_ID}`);
                const payrollJson = await payrollResponse.json();
                
                if (!payrollResponse.ok) {
                    throw new Error(`Payroll Fetch Failed: ${payrollResponse.status} - ${JSON.stringify(payrollJson)}`);
                }
                setPayrollData(payrollJson);

                setError(null);

            } catch (err: any) {
                console.error("API TEST ERROR:", err);
                setError(err.message || "Unknown fetching error occurred.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    if (isLoading) return <div style={{padding: '20px'}}>Loading API data...</div>;

    if (error) return (
        <div style={{ padding: '20px', color: 'red' }}>
            <h2>Connection Error!</h2>
            <p>Check the backend server (port 8080) and CORS settings.</p>
            <pre style={{border: '1px solid red', padding: '10px'}}>{error}</pre>
        </div>
    );

    return (
        <div style={{ padding: '20px', fontFamily: 'monospace' }}>
            <h1>✅ API Connection Success! (Raw Data)</h1>
            <p>Backend (MySQL) data is being successfully retrieved.</p>
            
            <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flex: 1 }}>
                    <h3>Employee Details (Employees/1):</h3>
                    <pre style={{ backgroundColor: '#f0f0f0', padding: '10px', borderRadius: '4px' }}>
                        {JSON.stringify(employeeData, null, 2)}
                    </pre>
                </div>
                <div style={{ flex: 1 }}>
                    <h3>Payroll Records (Payroll/employee/1):</h3>
                    <pre style={{ backgroundColor: '#f0f0f0', padding: '10px', borderRadius: '4px' }}>
                        {JSON.stringify(payrollData, null, 2)}
                    </pre>
                </div>
            </div>
            
            <p style={{ marginTop: '20px', fontWeight: 'bold' }}>You can now integrate this data into the EmployeeDashboard component.</p>
        </div>
    );
};

export default ApiTest;


import ApiTest from "./components/ApiTest"; // <<< NEW IMPORT

// ... other imports ...

const App = () => {
    // ... all setup ...
    return (
        <QueryClientProvider client={queryClient}>
            {/* ... other providers ... */}
            <BrowserRouter>
                <Routes>
                    <Route 
                        path="/" 
                        // --- TEMPORARILY RENDER THE TEST COMPONENT DIRECTLY ---
                        element={<ApiTest />} // <<< RENDER TEST HERE
                    />
                    
                    {/* ... other routes remain the same ... */}

                    {/* Optional: You can also place the test component here: */}
                    {/* <Route path="/api-test" element={<ApiTest />} /> */}
                </Routes>
            </BrowserRouter>
            {/* ... other providers ... */}
        </QueryClientProvider>
    );
};
