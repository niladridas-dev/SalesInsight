import { useEffect, useState } from 'react';

import {
  getSalesSummary,
  getProductAnalytics,
  getCategoryAnalytics,
  getRegionAnalytics,
  getAllSales,
  createSale,
  updateSale,
  deleteSale,
  uploadCSV,
  getMonthlyRevenue
} from './services/api';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

import './App.css';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

function App() {
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [sales, setSales] = useState([]);
  // Add Sale form states
  const [showForm, setShowForm] = useState(false);
  // Edit Sale states
const [editingSaleId, setEditingSaleId] = useState(null);

  const [newSale, setNewSale] = useState({
    order_id: '',
    product: '',
    category: 'Electronics',
    quantity: '',
    price: '',
    region: 'East',
    sale_date: ''
});
const [theme, setTheme] = useState(
    localStorage.getItem('salesinsight-theme') || 'dark'
);

useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);

    localStorage.setItem('salesinsight-theme', theme);
}, [theme]);
  // Filter sales records
const filteredSales = sales.filter((item) => {
  const matchesSearch = item.product
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesCategory =
    categoryFilter === 'All' || item.category === categoryFilter;

  const matchesRegion =
    regionFilter === 'All' || item.region === regionFilter;

  return matchesSearch && matchesCategory && matchesRegion;
});
// Handle new sale submission
const handleCreateSale = async (e) => {
  e.preventDefault();

  try {
    const saleData = {
      order_id: Number(newSale.order_id),
      product: newSale.product.trim(),
      category: newSale.category,
      quantity: Number(newSale.quantity),
      price: Number(newSale.price),
      region: newSale.region,
      sale_date: newSale.sale_date || null
    };

    await createSale(saleData);

    // Refresh dashboard data
    const [
      summaryData,
      productData,
      categoryData,
      regionData,
      salesData,
      monthlyRevenueData
    ] = await Promise.all([
      getSalesSummary(),
      getProductAnalytics(),
      getCategoryAnalytics(),
      getRegionAnalytics(),
      getAllSales(),
      getMonthlyRevenue()
    ]);

    setSummary(summaryData);
    setProducts(productData);
    setCategories(categoryData);
    setRegions(regionData);
    setMonthlyRevenue(monthlyRevenueData);
    console.log("Monthly Revenue Data:", monthlyRevenueData);
    setSales(salesData);

    // Reset form
    setNewSale({
    order_id: '',
    product: '',
    category: 'Electronics',
    quantity: '',
    price: '',
    region: 'East',
    sale_date: ''
});

    setShowForm(false);

  } catch (err) {
    alert(err.message);
  }
};
// Load existing sale data into the form

const handleEditClick = (sale) => {
  setEditingSaleId(sale.id);

  setNewSale({
    order_id: sale.order_id,
    product: sale.product,
    category: sale.category,
    quantity: sale.quantity,
    price: sale.price,
    region: sale.region,
    sale_date: sale.sale_date || ''
  });

  setShowForm(true);
};


// Update existing sale
const handleUpdateSale = async (e) => {
  e.preventDefault();

  try {
    const saleData = {
      order_id: Number(newSale.order_id),
      product: newSale.product.trim(),
      category: newSale.category,
      quantity: Number(newSale.quantity),
      price: Number(newSale.price),
      region: newSale.region,
      sale_date: newSale.sale_date || null
    };

    await updateSale(editingSaleId, saleData);

    const [
      summaryData,
      productData,
      categoryData,
      regionData,
      salesData
    ] = await Promise.all([
      getSalesSummary(),
      getProductAnalytics(),
      getCategoryAnalytics(),
      getRegionAnalytics(),
      getAllSales()
    ]);

    setSummary(summaryData);
    setProducts(productData);
    setCategories(categoryData);
    setRegions(regionData);
    setSales(salesData);

    setEditingSaleId(null);
    setShowForm(false);

    setNewSale({
      order_id: sale.order_id,
      product: sale.product,
      category: sale.category,
      quantity: sale.quantity,
      price: sale.price,
      region: sale.region,
      sale_date: sale.sale_date || ''
});

    alert('Sale updated successfully!');

  } catch (err) {
    alert(err.message);
  }
};
// Delete a sales record
const handleDeleteSale = async (saleId) => {
    const confirmDelete = window.confirm(
        'Are you sure you want to delete this sales record?'
    );

    if (!confirmDelete) {
        return;
    }

    try {
        await deleteSale(saleId);

        // Refresh dashboard data
        const [
            summaryData,
            productData,
            categoryData,
            regionData,
            salesData
        ] = await Promise.all([
            getSalesSummary(),
            getProductAnalytics(),
            getCategoryAnalytics(),
            getRegionAnalytics(),
            getAllSales()
        ]);

        setSummary(summaryData);
        setProducts(productData);
        setCategories(categoryData);
        setRegions(regionData);
        setSales(salesData);

        alert('Sales record deleted successfully!');
    } catch (err) {
        alert(err.message);
    }
};
// Handle CSV file upload
// Handle CSV file upload
const handleCSVUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    try {
        const result = await uploadCSV(file);

        // Refresh dashboard data
        const [
            summaryData,
            productData,
            categoryData,
            regionData,
            salesData
        ] = await Promise.all([
            getSalesSummary(),
            getProductAnalytics(),
            getCategoryAnalytics(),
            getRegionAnalytics(),
            getAllSales()
        ]);

        setSummary(summaryData);
        setProducts(productData);
        setCategories(categoryData);
        setRegions(regionData);
        setSales(salesData);

        // Display upload report
        let message = `CSV Upload Completed!\n\n`;
        message += `Records Imported: ${result.records_imported}\n`;
        message += `Records Skipped: ${result.records_skipped}\n`;

        if (result.errors.length > 0) {
            message += `\nValidation Errors:\n`;

            result.errors.forEach((error) => {
                message += `Row ${error.row}: ${error.error}\n`;
            });
        }

        alert(message);

    } catch (err) {
        alert(`CSV Upload Failed: ${err.message}`);
    }

    e.target.value = '';
};
  
useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      const [
        summaryData,
        productData,
        categoryData,
        regionData,
        salesData,
        monthlyRevenueData
      ] = await Promise.all([
        getSalesSummary(),
        getProductAnalytics(),
        getCategoryAnalytics(),
        getRegionAnalytics(),
        getAllSales(),
        getMonthlyRevenue()
      ]);

      setSummary(summaryData);
      setProducts(productData);
      setCategories(categoryData);
      setRegions(regionData);
      setSales(salesData);
      setMonthlyRevenue(monthlyRevenueData);

      console.log("Monthly Revenue Data:", monthlyRevenueData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();
}, []);


  if (loading) {
    return <h2>Loading SalesInsight Dashboard...</h2>;
  }

  if (error) {
    return <h2>Error: {error}</h2>;
  }

  return (
    <div className="dashboard">

      <header className="header">
        <h1>SalesInsight</h1>
        <div className="theme-toggle">

    <button
    type="button"
    className="theme-icon-button"
    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
>
    {theme === 'dark' ? '☀' : '☾'}
</button>

</div>
        <p>Business Sales Analytics Dashboard</p>
      </header>

      {/* KPI Cards */}
      <section className="summary-section">

        <div className="summary-card">
          <h3>Total Revenue</h3>
          <h2>₹{summary.total_revenue.toLocaleString('en-IN')}</h2>
        </div>

        <div className="summary-card">
          <h3>Total Orders</h3>
          <h2>{summary.total_orders}</h2>
        </div>

        <div className="summary-card">
          <h3>Products Sold</h3>
          <h2>{summary.total_quantity}</h2>
        </div>

        <div className="summary-card">
          <h3>Average Order Value</h3>
          <h2>₹{summary.average_order_value.toLocaleString('en-IN')}</h2>
        </div>

      </section>

      {/* Product Revenue Chart */}
      <section className="analytics-section">

        <div className="analytics-card">
          <h2>Product Revenue Analysis</h2>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={products} layout="vertical">

              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

              <XAxis type="number" stroke="#94a3b8" />

              <YAxis
                dataKey="product"
                type="category"
                stroke="#94a3b8"
                width={90}
              />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value).toLocaleString('en-IN')}`
                }
                contentStyle={{
                  backgroundColor: '#151e30',
                  border: '1px solid #334155',
                  color: '#fff'
                }}
              />

              <Bar
                dataKey="total_revenue"
                fill="#3b82f6"
                radius={[0, 5, 5, 0]}
              />

            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-card">
          <h3>Monthly Revenue Analysis</h3>

          <ResponsiveContainer width="100%" height={300}>
          <BarChart
                data={monthlyRevenue.map((item) => ({
                ...item,
                  month_label: new Date(
                  item.year,
                  item.month - 1
              ).toLocaleString('en-IN', {
                  month: 'short',
                  year: 'numeric'
          })
      }))}
    >
      <CartesianGrid
        strokeDasharray="3 3"
        stroke="#334155"
      />

      <XAxis
        dataKey="month_label"
        stroke="#94a3b8"
      />

      <YAxis
        stroke="#94a3b8"
        tickFormatter={(value) =>
          `₹${Number(value).toLocaleString('en-IN')}`
        }
      />

      <Tooltip
        formatter={(value) =>
          `₹${Number(value).toLocaleString('en-IN')}`
        }
        contentStyle={{
          backgroundColor: '#151e30',
          border: '1px solid #334155',
          color: '#fff'
        }}
      />

      <Bar
        dataKey="total_revenue"
        fill="#10b981"
        radius={[5, 5, 0, 0]}
      />
    </BarChart>
  </ResponsiveContainer>
</div>

        {/* Category Revenue Chart */}
        <div className="analytics-card">
          <h2>Category Revenue Distribution</h2>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>

              <Pie
                data={categories}
                dataKey="total_revenue"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {categories.map((entry, index) => (
                  <Cell
                    key={entry.category}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value).toLocaleString('en-IN')}`
                }
              />

              <Legend />

            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Regional Revenue Chart */}
        <div className="analytics-card">
          <h2>Regional Revenue Analysis</h2>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={regions}>

              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

              <XAxis dataKey="region" stroke="#94a3b8" />

              <YAxis stroke="#94a3b8" />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value).toLocaleString('en-IN')}`
                }
              />

              <Bar
                dataKey="total_revenue"
                fill="#10b981"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>
          </ResponsiveContainer>
        </div>

      </section>
      {/* Sales Records Table */}
      <section className="sales-table-section">
    <div className="add-sale-header">

      <button
          className="add-sale-button"
          onClick={() => setShowForm(!showForm)}
      >
        + Add New Sale
      </button>

      <label className="csv-upload-button">
        ↑ Upload CSV

      <input
        type="file"
        accept=".csv"
        onChange={handleCSVUpload}
        hidden
      />
      </label>

    </div>

{showForm && (
  <form
  className="sale-form"
  onSubmit={editingSaleId ? handleUpdateSale : handleCreateSale}
>

    <input
      type="number"
      placeholder="Order ID"
      value={newSale.order_id}
      onChange={(e) => setNewSale({...newSale, order_id: e.target.value})}
      required
    />

    <input
      type="text"
      placeholder="Product Name"
      value={newSale.product}
      onChange={(e) => setNewSale({...newSale, product: e.target.value})}
      required
    />

    <select
      value={newSale.category}
      onChange={(e) => setNewSale({...newSale, category: e.target.value})}
    >
      <option value="Electronics">Electronics</option>
      <option value="Accessories">Accessories</option>
    </select>

    <input
      type="number"
      placeholder="Quantity"
      min="1"
      value={newSale.quantity}
      onChange={(e) => setNewSale({...newSale, quantity: e.target.value})}
      required
    />

    <input
      type="number"
      placeholder="Price"
      min="0.01"
      step="0.01"
      value={newSale.price}
      onChange={(e) => setNewSale({...newSale, price: e.target.value})}
      required
    />

    <select
      value={newSale.region}
      onChange={(e) => setNewSale({...newSale, region: e.target.value})}
    >
      <option value="East">East</option>
      <option value="West">West</option>
      <option value="North">North</option>
      <option value="South">South</option>
    </select>
    <input
      type="date"
      value={newSale.sale_date}
      onChange={(e) =>
        setNewSale({
            ...newSale,
            sale_date: e.target.value
        })
    }
    aria-label="Sale Date"
/>

    <button type="submit">
  {editingSaleId ? 'Update Sale' : 'Save Sale'}
</button>

    <button
      type="button"
      onClick={() => setShowForm(false)}
    >
      Cancel
    </button>

  </form>
)}
        <div className="filter-controls">

  <input
    type="text"
    placeholder="Search product..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
    value={categoryFilter}
    onChange={(e) => setCategoryFilter(e.target.value)}
  >
    <option value="All">All Categories</option>
    <option value="Electronics">Electronics</option>
    <option value="Accessories">Accessories</option>
  </select>

  <select
    value={regionFilter}
    onChange={(e) => setRegionFilter(e.target.value)}
  >
    <option value="All">All Regions</option>
    <option value="East">East</option>
    <option value="West">West</option>
    <option value="North">North</option>
    <option value="South">South</option>
  </select>

  <button
    onClick={() => {
      setSearchTerm('');
      setCategoryFilter('All');
      setRegionFilter('All');
    }}
  >
    Reset Filters
  </button>

</div>
        <div className="table-header">
          <div>
            <h2>Sales Records</h2>
            <p>Manage and monitor all sales transactions.</p>
          </div>

          <span className="record-count">
            {sales.length} Records
          </span>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Product</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Region</th>
                <th>Sale Date</th>
                <th>Revenue</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredSales.map((item) => (
                <tr key={item.id}>
                  <td>#{item.order_id}</td>
                  <td>{item.product}</td>
                  <td>{item.category}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.price.toLocaleString('en-IN')}</td>
                  <td>{item.region}</td>
                  <td>{item.sale_date
                      ? new Date(`${item.sale_date}T00:00:00`).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                      })
                      : '—'}
                  </td>
                  <td className="revenue-cell">
                    ₹{item.revenue.toLocaleString('en-IN')}
                  </td>
                  <td>
                    <button
                        className="edit-button"
                        onClick={() => handleEditClick(item)}
                    >
                    Edit
                    </button>

                    <button
                        className="delete-button"
                        onClick={() => handleDeleteSale(item.id)}
                    >
                    Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </section>

    </div>
  );
}

export default App;
