import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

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

  // Date Range Filter States
const [dateFilter, setDateFilter] = useState('All Time');
const [startDate, setStartDate] = useState('');
const [endDate, setEndDate] = useState('');

// Custom date dropdown states
const [startDay, setStartDay] = useState('');
const [startMonth, setStartMonth] = useState('');
const [startYear, setStartYear] = useState('');

const [endDay, setEndDay] = useState('');
const [endMonth, setEndMonth] = useState('');
const [endYear, setEndYear] = useState('');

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

// Format date as YYYY-MM-DD using local time
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// Handle date filter selection
const handleDateFilterChange = (value) => {
  setDateFilter(value);

  const today = new Date();
  let start = new Date(today);
  let end = new Date(today);

  switch (value) {
    case 'All Time':
      setStartDate('');
      setEndDate('');
      return;

    case 'Today':
      break;

    case 'Last 7 Days':
      start.setDate(today.getDate() - 6);
      break;

    case 'Last 30 Days':
      start.setDate(today.getDate() - 29);
      break;

    case 'This Month':
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      break;

    case 'Custom Range':
      return;

    default:
      return;
  }

  setStartDate(formatLocalDate(start));
  setEndDate(formatLocalDate(end));
};


// Format KPI percentage comparison
const getPercentageDisplay = (metric) => {
  if (!summary?.percentage_change) {
    return null;
  }

  const change = summary.percentage_change[metric];

  if (change === null || change === undefined) {
    return {
      text: 'No previous data',
      className: 'no-change'
    };
  }

  if (change > 0) {
    return {
      text: `↑ ${change}%`,
      className: 'positive-change'
    };
  }

  if (change < 0) {
    return {
      text: `↓ ${Math.abs(change)}%`,
      className: 'negative-change'
    };
  }

  return {
    text: '→ 0%',
    className: 'no-change'
  };
};


// Get number of days in the selected month
const getDaysInMonth = (month, year) => {
  if (!month || !year) return 31;

  return new Date(Number(year), Number(month), 0).getDate();
};

// Handle individual Day, Month and Year selections
const handleCustomDateChange = (type, part, value) => {
  const isStart = type === 'start';

  let day = isStart ? startDay : endDay;
  let month = isStart ? startMonth : endMonth;
  let year = isStart ? startYear : endYear;

  if (part === 'day') day = value;
  if (part === 'month') month = value;
  if (part === 'year') year = value;

  const setDay = isStart ? setStartDay : setEndDay;
  const setMonth = isStart ? setStartMonth : setEndMonth;
  const setYear = isStart ? setStartYear : setEndYear;
  const setDate = isStart ? setStartDate : setEndDate;

  // Limit the selected day when changing month or year
  const maxDays = getDaysInMonth(month, year);

  if (day && Number(day) > maxDays) {
    day = String(maxDays);
  }

  setDay(day);
  setMonth(month);
  setYear(year);

  // Build YYYY-MM-DD only when all three values are selected
  if (day && month && year) {
    const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    setDate(formattedDate);
  } else {
    setDate('');
  }
};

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


const handleExportCSV = () => {
  if (filteredSales.length === 0) {
    alert('No sales records available to export.');
    return;
  }

  const headers = [
    'Order ID',
    'Product',
    'Category',
    'Quantity',
    'Price',
    'Region',
    'Sale Date',
    'Revenue'
  ];

  const rows = filteredSales.map((item) => [
    item.order_id,
    item.product,
    item.category,
    item.quantity,
    item.price,
    item.region,
    item.sale_date || '',
    item.revenue
  ]);

  const csvContent = [
    headers,
    ...rows
  ]
    .map((row) =>
      row.map((value) =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'salesinsight-export.csv';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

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
      setLoading(true);
      setError('');

      const [
        summaryData,
        productData,
        categoryData,
        regionData,
        salesData,
        monthlyRevenueData
      ] = await Promise.all([
        getSalesSummary(startDate, endDate),
        getProductAnalytics(startDate, endDate),
        getCategoryAnalytics(startDate, endDate),
        getRegionAnalytics(startDate, endDate),
        getAllSales(startDate, endDate),
        getMonthlyRevenue(startDate, endDate)
      ]);

      setSummary(summaryData);
      setProducts(productData);
      setCategories(categoryData);
      setRegions(regionData);
      setSales(salesData);
      setMonthlyRevenue(monthlyRevenueData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();

}, [startDate, endDate]);


  if (loading) {
    return <h2>Loading SalesInsight Dashboard...</h2>;
  }

  if (error) {
    return <h2>Error: {error}</h2>;
  }

// Find the highest-revenue product
const topProduct = products.length
  ? products.reduce((highest, item) =>
      item.total_revenue > highest.total_revenue ? item : highest
    )
  : null;

// Find the highest-revenue category
const topCategory = categories.length
  ? categories.reduce((highest, item) =>
      item.total_revenue > highest.total_revenue ? item : highest
    )
  : null;

// Find the highest-revenue region
const topRegion = regions.length
  ? regions.reduce((highest, item) =>
      item.total_revenue > highest.total_revenue ? item : highest
    )
  : null;

// Calculate revenue contribution percentage
const getRevenueContribution = (revenue) => {
  if (!summary || summary.total_revenue === 0) {
    return 0;
  }

  return ((revenue / summary.total_revenue) * 100).toFixed(1);
};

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

      {/* Date Range Filter */}
<div className="date-filter-container">

  <label htmlFor="dateFilter">Date Range:</label>

  <select
    id="dateFilter"
    value={dateFilter}
    onChange={(e) => handleDateFilterChange(e.target.value)}
  >
    <option value="All Time">All Time</option>
    <option value="Today">Today</option>
    <option value="Last 7 Days">Last 7 Days</option>
    <option value="Last 30 Days">Last 30 Days</option>
    <option value="This Month">This Month</option>
    <option value="Custom Range">Custom Range</option>
  </select>

  {dateFilter === 'Custom Range' && (
  <div className="custom-date-inputs">

    {/* From Date */}
    <div className="date-group">
      <label>From:</label>

      <select
        value={startDay}
        onChange={(e) => handleCustomDateChange('start', 'day', e.target.value)}
      >
        <option value="">Day</option>
        {Array.from(
          { length: getDaysInMonth(startMonth, startYear) },
          (_, i) => i + 1
        ).map(day => (
          <option key={day} value={String(day)}>
            {day}
          </option>
        ))}
      </select>

      <select
        value={startMonth}
        onChange={(e) => handleCustomDateChange('start', 'month', e.target.value)}
      >
        <option value="">Month</option>
        {[
          'January', 'February', 'March', 'April',
          'May', 'June', 'July', 'August',
          'September', 'October', 'November', 'December'
        ].map((month, index) => (
          <option key={month} value={String(index + 1).padStart(2, '0')}>
            {month}
          </option>
        ))}
      </select>

      <select
        value={startYear}
        onChange={(e) => handleCustomDateChange('start', 'year', e.target.value)}
      >
        <option value="">Year</option>
        {Array.from({ length: 41 }, (_, i) => 2000 + i).map(year => (
          <option key={year} value={String(year)}>
            {year}
          </option>
        ))}
      </select>
    </div>

    {/* To Date */}
    <div className="date-group">
      <label>To:</label>

      <select
        value={endDay}
        onChange={(e) => handleCustomDateChange('end', 'day', e.target.value)}
      >
        <option value="">Day</option>
        {Array.from(
          { length: getDaysInMonth(endMonth, endYear) },
          (_, i) => i + 1
        ).map(day => (
          <option key={day} value={String(day)}>
            {day}
          </option>
        ))}
      </select>

      <select
        value={endMonth}
        onChange={(e) => handleCustomDateChange('end', 'month', e.target.value)}
      >
        <option value="">Month</option>
        {[
          'January', 'February', 'March', 'April',
          'May', 'June', 'July', 'August',
          'September', 'October', 'November', 'December'
        ].map((month, index) => (
          <option key={month} value={String(index + 1).padStart(2, '0')}>
            {month}
          </option>
        ))}
      </select>

      <select
        value={endYear}
        onChange={(e) => handleCustomDateChange('end', 'year', e.target.value)}
      >
        <option value="">Year</option>
        {Array.from({ length: 41 }, (_, i) => 2000 + i).map(year => (
          <option key={year} value={String(year)}>
            {year}
          </option>
        ))}
      </select>
    </div>

  </div>
)}

</div>

      
{/* KPI Cards */}
<section className="summary-section">

  <div className="summary-card">
    <h3>Total Revenue</h3>
    <h2>₹{summary.total_revenue.toLocaleString('en-IN')}</h2>
    {getPercentageDisplay('total_revenue') && (
      <p className={getPercentageDisplay('total_revenue').className}>
        {getPercentageDisplay('total_revenue').text}
      </p>
    )}
  </div>

  <div className="summary-card">
    <h3>Total Orders</h3>
    <h2>{summary.total_orders}</h2>
    {getPercentageDisplay('total_orders') && (
      <p className={getPercentageDisplay('total_orders').className}>
        {getPercentageDisplay('total_orders').text}
      </p>
    )}
  </div>

  <div className="summary-card">
    <h3>Products Sold</h3>
    <h2>{summary.total_quantity}</h2>
    {getPercentageDisplay('total_quantity') && (
      <p className={getPercentageDisplay('total_quantity').className}>
        {getPercentageDisplay('total_quantity').text}
      </p>
    )}
  </div>

  <div className="summary-card">
    <h3>Average Order Value</h3>
    <h2>₹{summary.average_order_value.toLocaleString('en-IN')}</h2>
    {getPercentageDisplay('average_order_value') && (
      <p className={getPercentageDisplay('average_order_value').className}>
        {getPercentageDisplay('average_order_value').text}
      </p>
    )}
  </div>

</section>


{/* Sales Performance Insights */}
<section className="insights-section">

  <div className="insight-card">
    <h3>Top Product</h3>

    <h2>{topProduct ? topProduct.product : 'No Data'}</h2>

    {topProduct && (
      <p>
        ₹{topProduct.total_revenue.toLocaleString('en-IN')} revenue
        ({getRevenueContribution(topProduct.total_revenue)}% contribution)
      </p>
    )}
  </div>

  <div className="insight-card">
    <h3>Top Category</h3>

    <h2>{topCategory ? topCategory.category : 'No Data'}</h2>

    {topCategory && (
      <p>
        ₹{topCategory.total_revenue.toLocaleString('en-IN')} revenue
        ({getRevenueContribution(topCategory.total_revenue)}% contribution)
      </p>
    )}
  </div>

  <div className="insight-card">
    <h3>Top Region</h3>

    <h2>{topRegion ? topRegion.region : 'No Data'}</h2>

    {topRegion && (
      <p>
        ₹{topRegion.total_revenue.toLocaleString('en-IN')} revenue
        ({getRevenueContribution(topRegion.total_revenue)}% contribution)
      </p>
    )}
  </div>

</section>


      {/* Product Revenue Chart */}
      <section className="analytics-section">

        <div className="analytics-card">
  <h2>Product Revenue Analysis</h2>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={products} layout="vertical">

      <CartesianGrid
        strokeDasharray="3 3"
        stroke={theme === 'dark' ? '#334155' : '#e2e8f0'}
      />

      <XAxis
        type="number"
        stroke={theme === 'dark' ? '#94a3b8' : '#475569'}
      />

      <YAxis
        dataKey="product"
        type="category"
        stroke={theme === 'dark' ? '#94a3b8' : '#475569'}
        width={90}
      />

      <Tooltip
        formatter={(value) =>
          `₹${Number(value).toLocaleString('en-IN')}`
        }
        contentStyle={{
          backgroundColor: theme === 'dark' ? '#151e30' : '#ffffff',
          border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
          color: theme === 'dark' ? '#ffffff' : '#1e293b'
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
        stroke={theme === 'dark' ? '#334155' : '#e2e8f0'}
      />

      <XAxis
        dataKey="month_label"
        stroke={theme === 'dark' ? '#94a3b8' : '#475569'}
      />

      <YAxis
        stroke={theme === 'dark' ? '#94a3b8' : '#475569'}
        tickFormatter={(value) =>
          `₹${Number(value).toLocaleString('en-IN')}`
        }
      />

      <Tooltip
        formatter={(value) =>
          `₹${Number(value).toLocaleString('en-IN')}`
        }
        contentStyle={{
          backgroundColor: theme === 'dark' ? '#151e30' : '#ffffff',
          border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
          color: theme === 'dark' ? '#ffffff' : '#1e293b'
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

  <div className="table-actions">
    <span className="record-count">
      {filteredSales.length} Records
    </span>

    <button
      className="export-button"
      onClick={handleExportCSV}
    >
      Export CSV
    </button>
  </div>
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
