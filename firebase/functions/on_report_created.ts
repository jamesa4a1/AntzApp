import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import * as logger from 'firebase-functions/logger';

export const onReportCreated = onDocumentCreated('reports/{reportId}', async (event) => {
  const report = event.data?.data();

  if (!report) {
    logger.warn('Report trigger fired without data');
    return;
  }

  const departmentMap: Record<string, string> = {
    lighting: 'engineering',
    garbage: 'sanitation',
    drainage: 'public-works',
    traffic: 'traffic-management',
  };

  const category = String(report.category ?? '').toLowerCase();
  const assignedDepartment = departmentMap[category] ?? 'city-hall-triage';

  logger.info('New report received', {
    reportId: event.params.reportId,
    assignedDepartment,
  });

  // Add FCM, email, or webhook dispatch here.
});
