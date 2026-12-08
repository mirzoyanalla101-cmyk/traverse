// Getting there and away. Times are as published by the operators.
export const rail = [
  { id: 'start', place: 'Valdeorna', line: 'Regional line from León (2 h 10 min)', freq: '3 trains a day; the last arrives 19:42.', verified: '2026-09-15', by: 'volunteer' },
  { id: 'end', place: 'Porto Llanavar', line: 'Coastal narrow-gauge line to Oviedo and Santander', freq: 'Hourly 07:00 to 21:00; fewer on Sundays.', verified: '2026-09-15', by: 'volunteer' },
];
export const buses = [
  { place: 'Cuetu Llano', stage: 2, to: 'Santolaya, León', freq: 'Tuesdays and Fridays only, 08:05.', verified: '2026-06-20', by: 'volunteer' },
  { place: 'Santolaya', stage: 3, to: 'León', freq: 'Weekdays 07:15 and 16:30.', verified: '2026-05-28', by: 'volunteer' },
  { place: 'Pandiello', stage: 5, to: 'Valdeorna, Oviedo', freq: 'Daily 08:00, 14:00, 18:45.', verified: '2026-09-01', by: 'volunteer' },
  { place: 'Rubiales', stage: 8, to: 'Pandiello, Viadangos', freq: 'Weekdays 09:10 and 17:20. Not August.', verified: '2025-06-30', by: 'volunteer' },
  { place: 'Viadangos', stage: 13, to: 'Ribadosa, Rubiales', freq: 'Weekdays 08:30 and 15:50.', verified: '2026-04-14', by: 'volunteer' },
  { place: 'Ribadosa', stage: 14, to: 'Oviedo, Porto Llanavar', freq: 'Daily, 5 a day; last 19:30.', verified: '2026-06-08', by: 'volunteer' },
  { place: 'Les Bories', stage: 15, to: 'Ribadosa', freq: 'School days only, 08:10 and 16:40.', verified: '2026-06-08', by: 'volunteer' },
  { place: 'Pontigo', stage: 16, to: 'Ribadosa', freq: 'Weekdays 07:40 and 14:10.', verified: '2026-07-30', by: 'volunteer' },
  { place: 'Arenalba', stage: 18, to: 'Porto Llanavar', freq: 'Daily 09:00, 13:00, 18:00.', verified: '2026-08-04', by: 'volunteer' },
  { place: 'Sellanes', stage: 19, to: 'Arenalba, Porto Llanavar', freq: 'Daily 10:15 and 17:45.', verified: '2026-08-04', by: 'volunteer' },
];
export const taxis = [
  { area: 'West (stages 1 to 5)', base: 'Pandiello', phone: '+34 600 000 201' },
  { area: 'Centre (stages 6 to 13)', base: 'Rubiales', phone: '+34 600 000 202' },
  { area: 'East (stages 14 to 20)', base: 'Ribadosa', phone: '+34 600 000 203' },
];
