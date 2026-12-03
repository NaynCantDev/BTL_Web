import axiosClient from './axiosClient';

// ----- Người 5 -----
const mealPlanApi = {
  get: () => axiosClient.get('/meal-plan').then((res) => res.data),
  save: (slots) => axiosClient.put('/meal-plan', { slots }).then((res) => res.data),
};

export default mealPlanApi;
