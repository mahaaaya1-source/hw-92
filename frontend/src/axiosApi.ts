import axios from 'axios';

const axiosApi = axios.create({
  baseURL: 'http://localhost:7000',
});

export default axiosApi;