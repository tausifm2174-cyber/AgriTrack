import api from './api';

/**
 * Crop Planning & Smart Recommendation Service
 * Integrates with backend endpoints:
 *   POST /api/v1/crop-recommendations/evaluate
 *   GET  /api/v1/crop-knowledge
 *   GET  /api/v1/crop-knowledge/{id}
 *   POST /api/v1/crop-schedules/generate
 *   GET  /api/v1/crop-schedules
 *   GET  /api/v1/crop-schedules/crop-cycle/{cropCycleId}
 *   GET  /api/v1/crop-schedules/today
 */
export const cropPlanningService = {
  async evaluateRecommendations(payload) {
    return api.post('/crop-recommendations/evaluate', payload);
  },

  async getAllCropKnowledge() {
    return api.get('/crop-knowledge');
  },

  async getCropKnowledgeById(id) {
    return api.get(`/crop-knowledge/${id}`);
  },

  async generateSchedule(payload) {
    return api.post('/crop-schedules/generate', payload);
  },

  async getUserSchedules() {
    return api.get('/crop-schedules');
  },

  async getScheduleByCropCycle(cropCycleId) {
    return api.get(`/crop-schedules/crop-cycle/${cropCycleId}`);
  },

  async getUpcomingTasks(daysAhead = 7) {
    return api.get('/crop-schedules/today', { params: { daysAhead } });
  },

  async completeTask(taskId, payload = {}) {
    return api.post(`/crop-schedules/tasks/${taskId}/complete`, payload);
  },

  async rescheduleTask(taskId, payload) {
    return api.put(`/crop-schedules/tasks/${taskId}/reschedule`, payload);
  },

  async skipTask(taskId, payload = {}) {
    return api.post(`/crop-schedules/tasks/${taskId}/skip`, payload);
  },

  async addTaskObservation(taskId, payload) {
    return api.post(`/crop-schedules/tasks/${taskId}/observation`, payload);
  },
};

export default cropPlanningService;
