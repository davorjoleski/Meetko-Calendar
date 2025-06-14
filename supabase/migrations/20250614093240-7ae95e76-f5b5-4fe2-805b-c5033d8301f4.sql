
-- Insert mock timeline events for the current employee (4fa44cb1-d1f5-4a74-a3cb-08470730b7ee)
INSERT INTO employee_timeline_events (
  employee_id,
  event_type,
  title,
  description,
  event_date,
  category,
  related_person_name
) VALUES 
(
  '4fa44cb1-d1f5-4a74-a3cb-08470730b7ee',
  'meeting',
  'Weekly 1:1 Meeting',
  'Discussed project progress and upcoming goals for Q1. Employee showed great enthusiasm for new initiatives.',
  '2024-06-10 14:00:00+00',
  'Regular Check-in',
  'John Manager'
),
(
  '4fa44cb1-d1f5-4a74-a3cb-08470730b7ee',
  'performance_evaluation',
  'Q2 Performance Review',
  'Excellent performance across all metrics. Demonstrated strong leadership skills and technical expertise.',
  '2024-06-01 10:00:00+00',
  'Quarterly Review',
  'Sarah HR'
),
(
  '4fa44cb1-d1f5-4a74-a3cb-08470730b7ee',
  'salary_change',
  'Salary Increase',
  'Merit-based salary increase of 8% effective immediately due to outstanding performance.',
  '2024-05-15 09:00:00+00',
  'Compensation',
  'HR Department'
),
(
  '4fa44cb1-d1f5-4a74-a3cb-08470730b7ee',
  'bonus',
  'Project Completion Bonus',
  'Received bonus for successfully delivering the Q1 project ahead of schedule and under budget.',
  '2024-04-20 16:00:00+00',
  'Recognition',
  'Project Team'
),
(
  '4fa44cb1-d1f5-4a74-a3cb-08470730b7ee',
  'knowledge_sharing',
  'Technical Workshop Presentation',
  'Presented on React best practices to the development team. Great feedback from colleagues.',
  '2024-04-10 11:00:00+00',
  'Learning & Development',
  'Development Team'
),
(
  '4fa44cb1-d1f5-4a74-a3cb-08470730b7ee',
  'feedback',
  'Peer Feedback Session',
  'Received positive feedback from team members on collaboration and communication skills.',
  '2024-03-25 15:30:00+00',
  'Team Feedback',
  'Team Members'
),
(
  '4fa44cb1-d1f5-4a74-a3cb-08470730b7ee',
  'non_jd_activity',
  'Mentorship Program',
  'Started mentoring junior developers as part of the company mentorship initiative.',
  '2024-03-15 13:00:00+00',
  'Mentorship',
  'Junior Developers'
),
(
  '4fa44cb1-d1f5-4a74-a3cb-08470730b7ee',
  'interview',
  'Technical Interview Panel',
  'Participated in technical interviews for new JavaScript developer candidates.',
  '2024-03-05 14:00:00+00',
  'Recruitment',
  'Hiring Team'
);

-- Add some timeline events for a few other employees as well for testing
INSERT INTO employee_timeline_events (
  employee_id,
  event_type,
  title,
  description,
  event_date,
  category,
  related_person_name
) VALUES 
-- For another employee (you can replace with actual employee IDs from your system)
(
  (SELECT id FROM employees WHERE email = 'aleksandra.veleva@intertec.io' LIMIT 1),
  'meeting',
  'Team Sync Meeting',
  'Monthly team synchronization meeting to align on department goals.',
  '2024-06-12 10:00:00+00',
  'Team Meeting',
  'Department Head'
),
(
  (SELECT id FROM employees WHERE email = 'aleksandra.veleva@intertec.io' LIMIT 1),
  'performance_evaluation',
  'Annual Performance Review',
  'Outstanding performance in leading HR initiatives and team development.',
  '2024-05-30 14:00:00+00',
  'Annual Review',
  'CEO'
);
