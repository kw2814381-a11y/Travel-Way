
import { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip
} from "recharts";
import "../componentDesign/adminDashboardDesign.css";

function AdminDashboardComponent() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    "http://localhost:5000/api/bookings/dashboard-stats",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load dashboard");
                }

                setStats(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardStats();
    }, []);

    if (loading) {
        return <p className="dashboard-message">Loading dashboard...</p>;
    }

    if (error) {
        return <p className="dashboard-error">{error}</p>;
    }

    if (!stats) {
        return <p className="dashboard-message">No dashboard data available.</p>;
    }

    const monthlyData = (stats.monthlyStats || []).map((month) => ({
        month: new Date(2000, month._id - 1).toLocaleString("en", {
            month: "short"
        }),
        totalBookings: month.totalBookings,
        totalRevenue: month.totalRevenue
    }));

    return (
        <section className="admin-dashboard">
            <h2>Admin Dashboard</h2>

            <div className="dashboard-cards">
                <div className="dashboard-card">
                    <h3>Total Bookings</h3>
                    <p>{stats.totalBookings}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Active Bookings</h3>
                    <p>{stats.activeBookings}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Total Revenue</h3>
                    <p>{stats.totalRevenue}</p>
                </div>
            </div>

            <div className="dashboard-charts">
                <div className="dashboard-chart">
                    <h3>Monthly Bookings</h3>

                    {monthlyData.length === 0 ? (
                        <p>No booking data available.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar
                                    dataKey="totalBookings"
                                    name="Bookings"
                                    fill="#2563eb"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="dashboard-chart">
                    <h3>Monthly Revenue</h3>

                    {monthlyData.length === 0 ? (
                        <p>No revenue data available.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Line
                                    type="monotone"
                                    dataKey="totalRevenue"
                                    name="Revenue"
                                    stroke="#16a34a"
                                    strokeWidth={3}
                                    activeDot={{ r: 7 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            <div className="monthly-statistics">
                <h3>Monthly Statistics</h3>

                {monthlyData.length === 0 ? (
                    <p>No monthly statistics available.</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Month</th>
                                <th>Bookings</th>
                                <th>Revenue</th>
                            </tr>
                        </thead>

                        <tbody>
                            {monthlyData.map((month) => (
                                <tr key={month.month}>
                                    <td>{month.month}</td>
                                    <td>{month.totalBookings}</td>
                                    <td>{month.totalRevenue}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </section>
    );
}

export default AdminDashboardComponent;