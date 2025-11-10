class ApiClient {
  // constructor(baseURL = "http://10.5.157.124:8080/api/v1") {
  //   this.baseURL = baseURL;
  // }
  constructor(baseURL = "http://localhost:8080/api/v1") {
    this.baseURL = baseURL;
  }
  async request(endpoint, options = {}) {
    try {
      console.log({
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        ...options,
      });
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        ...options,
      });

      // Parse JSON safely even if not ok
      const contentType = response.headers.get("content-type");
      const data = contentType && contentType.includes("application/json")
        ? await response.json()
        : await response.text();

      // Handle HTTP errors cleanly
      if (!response.ok) {
        const error = new Error(data.message || response.statusText);
        error.status = response.status;
        error.body = data;
        throw error;
      }

      return data;
    } catch (error) {
      console.error("❌ Fetch error:", error.status || "", error.message);
      throw error;
    }
  }


  // Shortcut methods
  async get(endpoint, headers = {}) {
    return this.request(endpoint, { method: "GET", headers });
  }

  async post(endpoint, body = {}, headers = {}) {
    console.log("from post",JSON.stringify(body))
    return this.request(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
      headers,
    });
  }

  async put(endpoint, body = {}, headers = {}) {
    return this.request(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
      headers,
    });
  }

  async delete(endpoint, headers = {}) {
    return this.request(endpoint, { method: "DELETE", headers });
  }
}

const api = new ApiClient();
export default api;
