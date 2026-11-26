import { useState, useEffect } from 'react';
// FIX: Using a common relative path (../) that is often more reliable than aliases (@/)
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'; 
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { useToast } from '../hooks/use-toast';
import { apiService, type Employee } from '../services/apiService';
import Navbar from '../components/Navbar'; 
import { UserPlus, Edit, Trash2, DollarSign, Users, Loader2, Eye, TrendingUp, Calendar, RefreshCw } from 'lucide-react';

const HRDashboard = () => {
    // Corrected state structure to align with Employee entity (firstName, lastName, employeeCode, etc.)
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [credentialsDialogOpen, setCredentialsDialogOpen] = useState(false);
    const [selectedEmployeeCredentials, setSelectedEmployeeCredentials] = useState<{email: string, password: string, role: string, employeeName: string} | null>(null);
    const [formData, setFormData] = useState({
        firstName: '', 
        lastName: '',  
        employeeCode: '', 
        email: '',
        designation: '',
        salary: '',
        joiningDate: '',
    });
    const { toast } = useToast();

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            // Calls GET /api/employees
            const data = await apiService.getAllEmployees(); 
            setEmployees(data);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to fetch employees',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            // CRITICAL: Map form data to the expected DTO/Entity structure
            // Validate salary before parsing
            const salary = parseFloat(formData.salary);
            if (isNaN(salary) || salary <= 0) {
                toast({
                    title: 'Error',
                    description: 'Please enter a valid salary amount',
                    variant: 'destructive',
                });
                return;
            }

            const employeeData = {
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                designation: formData.designation,
                salary: salary,
                joiningDate: formData.joiningDate,
                position: formData.designation, // Using designation for the position field
                // Generate a unique code only on creation, otherwise use existing code
                employeeCode: editingEmployee ? editingEmployee.employeeCode : `EMP-${Date.now()}`,
            };

            // Debug: Log the data being sent
            console.log('Sending employee data:', employeeData);

            if (editingEmployee) {
                // Calls PUT /api/employees/{id}
                await apiService.updateEmployee(editingEmployee.id, employeeData); 
                toast({ title: 'Success', description: 'Employee updated successfully' });
            } else {
                // Calls POST /api/employees
                await apiService.createEmployee(employeeData);
                toast({ title: 'Success', description: 'Employee added successfully' });
            }

            setDialogOpen(false);
            resetForm();
            fetchEmployees();
        } catch (error: any) {
            console.error('Error creating/updating employee:', error);
            console.error('Error response:', error.response?.data);
            toast({
                title: 'Error',
                description: error.response?.data?.message || error.message || 'Operation failed. Ensure Employee Code is unique.',
                variant: 'destructive',
            });
        }
    };

    const handleEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        // Map backend entity structure to form data for editing
        setFormData({
            firstName: employee.firstName,
            lastName: employee.lastName,
            employeeCode: employee.employeeCode,
            email: employee.email,
            designation: employee.designation,
            salary: employee.salary.toString(),
            joiningDate: employee.joiningDate,
        });
        setDialogOpen(true);
    };

    const handleDelete = async (id: number) => {
        // IMPORTANT: Replace window.confirm() with a proper shadcn Dialog component in a real app
        if (!window.confirm('Are you sure you want to delete this employee?')) return; 

        try {
            // Calls DELETE /api/employees/{id}
            await apiService.deleteEmployee(id);
            toast({ title: 'Success', description: 'Employee deleted successfully' });
            fetchEmployees();
        } catch (error: any) {
             toast({ title: 'Error', description: error.message || 'Failed to delete employee', variant: 'destructive' });
        }
    };

    const handleRunPayroll = async (employeeId: number) => {
        try {
            const now = new Date();
            console.log('Running payroll for employee:', employeeId, 'Month:', now.getMonth() + 1, 'Year:', now.getFullYear());
            
            // Calls POST /api/payroll/run
            const result = await apiService.runPayroll({
                employeeIds: [employeeId],
                month: now.getMonth() + 1,
                year: now.getFullYear(),
            });
            
            console.log('Payroll result:', result);
            
            if (result.length === 0) {
                toast({ 
                    title: 'Already Exists', 
                    description: `Payroll for ${now.toLocaleString('default', { month: 'long' })} ${now.getFullYear()} already exists for this employee. Cannot create duplicate.`,
                    variant: 'default'
                });
            } else {
                toast({ 
                    title: 'Success', 
                    description: `Payroll generated successfully! Created ${result.length} new payroll record(s) for ${now.toLocaleString('default', { month: 'long' })} ${now.getFullYear()}.` 
                });
            }
            fetchEmployees(); // Refresh the employee list
        } catch (error: any) {
            console.error('Payroll error:', error);
            console.error('Error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status
            });
            
            toast({ 
                title: 'Error', 
                description: `Failed to run payroll: ${error.message || 'Unknown error'}`, 
                variant: 'destructive' 
            });
        }
    };

    const handleShowCredentials = async (employeeId: number) => {
        try {
            const credentials = await apiService.getEmployeeCredentials(employeeId);
            setSelectedEmployeeCredentials(credentials);
            setCredentialsDialogOpen(true);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to get employee credentials', variant: 'destructive' });
        }
    };

    const resetForm = () => {
        setFormData({
            firstName: '',
            lastName: '',
            employeeCode: '',
            email: '',
            designation: '',
            salary: '',
            joiningDate: '',
        });
        setEditingEmployee(null);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">HR Dashboard</h1>
                        <p className="text-muted-foreground mt-1">Manage employees and payroll</p>
                    </div>
                    <Dialog open={dialogOpen} onOpenChange={(open) => {
                        setDialogOpen(open);
                        if (!open) resetForm();
                    }}>
                        <DialogTrigger asChild>
                            <Button className="gap-2">
                                <UserPlus className="h-4 w-4" />
                                Add Employee
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                            <DialogHeader>
                                <DialogTitle>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName">First Name</Label>
                                        <Input
                                            id="firstName"
                                            value={formData.firstName}
                                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lastName">Last Name</Label>
                                        <Input
                                            id="lastName"
                                            value={formData.lastName}
                                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="designation">Designation</Label>
                                        <Input
                                            id="designation"
                                            value={formData.designation}
                                            onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                                            required
                                        />
                                    </div>
                                     {/* This field is not needed on the backend entity, but useful for form structure */}
                                    <div className="space-y-2">
                                        <Label htmlFor="employeeCode">Employee Code (Auto-Gen)</Label> 
                                        <Input
                                            id="employeeCode"
                                            value={editingEmployee ? editingEmployee.employeeCode : 'Will be generated'}
                                            disabled
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="salary">Salary (INR)</Label>
                                        <Input
                                            id="salary"
                                            type="number"
                                            value={formData.salary}
                                            onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="joiningDate">Joining Date</Label>
                                        <Input
                                            id="joiningDate"
                                            type="date"
                                            value={formData.joiningDate}
                                            onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <Button type="submit" className="w-full">
                                    {editingEmployee ? 'Update Employee' : 'Add Employee'}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                    <Users className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Employees</p>
                                    <p className="text-2xl font-bold text-primary">{employees.length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                                    <TrendingUp className="h-5 w-5 text-accent" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Average Salary</p>
                                    <p className="text-2xl font-bold text-accent">
                                        {employees.length > 0 
                                            ? formatCurrency(employees.reduce((sum, emp) => sum + emp.salary, 0) / employees.length)
                                            : '₹0'
                                        }
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                    <DollarSign className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Payroll</p>
                                    <p className="text-2xl font-bold text-primary">
                                        {formatCurrency(employees.reduce((sum, emp) => sum + emp.salary, 0))}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                                    <Calendar className="h-5 w-5 text-accent" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">This Month</p>
                                    <p className="text-2xl font-bold text-accent">
                                        {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Employee Management */}

                {/* Employees Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>All Employees</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {employees.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                No employees found. Add your first employee to get started.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ID / Code</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Designation</TableHead>
                                            <TableHead className="text-right">Salary</TableHead>
                                            <TableHead>Joining Date</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {employees.map((employee) => (
                                            <TableRow key={employee.id}>
                                                <TableCell className="font-mono text-xs">{employee.employeeCode || employee.id}</TableCell>
                                                <TableCell className="font-medium">{employee.firstName} {employee.lastName}</TableCell>
                                                <TableCell>{employee.email}</TableCell>
                                                <TableCell>{employee.designation}</TableCell>
                                                <TableCell className="text-right">{formatCurrency(employee.salary)}</TableCell>
                                                <TableCell>{employee.joiningDate}</TableCell>
                                                <TableCell>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleRunPayroll(employee.id)}
                                                            className="gap-1"
                                                        >
                                                            <DollarSign className="h-3 w-3" />
                                                            Run Payroll
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleShowCredentials(employee.id)}
                                                            className="gap-1"
                                                        >
                                                            <Eye className="h-3 w-3" />
                                                            Credentials
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleEdit(employee)}
                                                        >
                                                            <Edit className="h-3 w-3" />
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleDelete(employee.id)}
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Credentials Dialog */}
            <Dialog open={credentialsDialogOpen} onOpenChange={setCredentialsDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Employee Login Credentials</DialogTitle>
                    </DialogHeader>
                    {selectedEmployeeCredentials && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">Employee Name</Label>
                                <div className="p-2 bg-muted rounded-md text-sm">
                                    {selectedEmployeeCredentials.employeeName}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">Email</Label>
                                <div className="p-2 bg-muted rounded-md text-sm font-mono">
                                    {selectedEmployeeCredentials.email}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">Password</Label>
                                <div className="p-2 bg-muted rounded-md text-sm font-mono">
                                    {selectedEmployeeCredentials.password}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">Role</Label>
                                <div className="p-2 bg-muted rounded-md text-sm">
                                    {selectedEmployeeCredentials.role}
                                </div>
                            </div>
                            <div className="pt-4">
                                <Button 
                                    onClick={() => setCredentialsDialogOpen(false)} 
                                    className="w-full"
                                >
                                    Close
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default HRDashboard;
