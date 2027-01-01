const API_URL = "http://127.0.0.1:8000";

// Build date range query parameters
const getDateQuery = (startDate, endDate) => {
    const params = new URLSearchParams();

    if (startDate) {
        params.append('start_date', startDate);
    }

    if (endDate) {
        params.append('end_date', endDate);
    }

    const query = params.toString();

    return query ? `?${query}` : '';
};

// Fetch sales summary
export const getSalesSummary = async (startDate, endDate) => {
    const response = await fetch(`${API_URL}/analytics/summary${getDateQuery(startDate, endDate)}`);

    if (!response.ok) {
        throw new Error("Failed to fetch sales summary");
    }

    return await response.json();
};

// Fetch product analytics
export const getProductAnalytics = async (startDate, endDate) => {
    const response = await fetch(`${API_URL}/analytics/products${getDateQuery(startDate, endDate)}`);

    if (!response.ok) {
        throw new Error("Failed to fetch product analytics");
    }

    return await response.json();
};

// Fetch category analytics
export const getCategoryAnalytics = async (startDate, endDate) => {
    const response = await fetch(`${API_URL}/analytics/categories${getDateQuery(startDate, endDate)}`);

    if (!response.ok) {
        throw new Error("Failed to fetch category analytics");
    }

    return await response.json();
};

// Fetch region analytics
export const getRegionAnalytics = async (startDate, endDate) => {
    const response = await fetch(`${API_URL}/analytics/regions${getDateQuery(startDate, endDate)}`);

    if (!response.ok) {
        throw new Error("Failed to fetch region analytics");
    }

    return await response.json();
};

// Fetch all sales records
export const getAllSales = async (startDate, endDate) => {
    const response = await fetch(`${API_URL}/sales/${getDateQuery(startDate, endDate)}`);

    if (!response.ok) {
        throw new Error("Failed to fetch sales records");
    }

    return await response.json();
};

// Create a new sales record
export const createSale = async (saleData) => {
    const response = await fetch(`${API_URL}/sales/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(saleData)
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create sales record');
    }

    return await response.json();
};

// Update an existing sales record
export const updateSale = async (saleId, saleData) => {
    const response = await fetch(`${API_URL}/sales/${saleId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(saleData)
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update sales record');
    }

    return await response.json();
};

// Delete an existing sales record
export const deleteSale = async (saleId) => {
    const response = await fetch(`${API_URL}/sales/${saleId}`, {
        method: 'DELETE'
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to delete sales record');
    }

    return await response.json();
};

// Upload CSV file
export const uploadCSV = async (file) => {
    const formData = new FormData();

    formData.append('file', file);

    const response = await fetch(`${API_URL}/upload/csv`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'CSV upload failed');
    }

    return await response.json();
};


// Get Monthly Revenue Analytics
export const getMonthlyRevenue = async (startDate, endDate) => {
  const response = await fetch(`${API_URL}/analytics/monthly-revenue${getDateQuery(startDate, endDate)}`);

  if (!response.ok) {
    throw new Error('Failed to fetch monthly revenue');
  }

  return response.json();
};
