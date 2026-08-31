import apiClient from './apiClient';

/**
 * Submits an attendance request (Office / Remote / Field) to the backend.
 *
 * @param {Object} payload
 * @param {string} payload.date - Format: "YYYY-MM-DD"
 * @param {string} [payload.checkInTime] - Format: "HH:mm:ss"
 * @param {string} [payload.checkOutTime] - Format: "HH:mm:ss"
 * @param {string} payload.entryType - e.g. "REMOTE", "OFFICE", "FIELD"
 * @param {string} payload.reason - Reason or description
 * @param {boolean} [payload.activeStatus=true] - Active status
 * @param {string} payload.currentLocationName - Location description (e.g. "Dhaka, Bangladesh")
 * @param {string} payload.currentLocationUrl - Maps URL (e.g. "https://www.google.com/maps?q=23.8103,90.4125")
 * @param {string|number} payload.latitude - Latitude string
 * @param {string|number} payload.longitude - Longitude string
 * @returns {Promise<any>}
 */
export const submitAttendanceRequestApi = async (payload) => {
  const response = await apiClient.post('/api/v1/attendance-request/app', {
    date: payload.date,
    checkInTime: payload.checkInTime || null,
    checkOutTime: payload.checkOutTime || null,
    entryType: payload.entryType || 'OFFICE',
    reason: payload.reason || '',
    activeStatus: payload.activeStatus ?? true,
    currentLocationName: payload.currentLocationName || '',
    currentLocationUrl: payload.currentLocationUrl || '',
    latitude: String(payload.latitude || ''),
    longitude: String(payload.longitude || ''),
  });
  return response.data;
};
