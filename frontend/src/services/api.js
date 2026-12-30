const API_URL = "http://127.0.0.1:8000";

// Fetch sales summary
export const getSalesSummary = async () => {
    const response = await fetch(`${API_URL}/analytics/summary`);

    if (!response.ok) {
        throw new Error("Failed to fetch sales summary");
    }

    return await response.json();
};

// Fetch product analytics
export const getProductAnalytics = async () => {
    const response = await fetch(`${API_URL}/analytics/products`);

    if (!response.ok) {
        throw new Error("Failed to fetch product analytics");
    }

    return await response.json();
};

// Fetch category analytics
export const getCategoryAnalytics = async () => {
    const response = await fetch(`${API_URL}/analytics/categories`);

    if (!response.ok) {
        throw new Error("Failed to fetch category analytics");
    }

    return await response.json();
};

// Fetch region analytics
export const getRegionAnalytics = async () => {
    const response = await fetch(`${API_URL}/analytics/regions`);

    if (!response.ok) {
        throw new Error("Failed to fetch region analytics");
    }

    return await response.json();
};

// Fetch all sales records
export const getAllSales = async () => {
    const response = await fetch(`${API_URL}/sales/`);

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
export const getMonthlyRevenue = async () => {
  const response = await fetch(`${API_URL}/analytics/monthly-revenue`);

  if (!response.ok) {
    throw new Error('Failed to fetch monthly revenue');
  }

  return response.json();
};
