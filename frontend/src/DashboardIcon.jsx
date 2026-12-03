const paths = {
  brand: 'M2 10l10-5 10 5-10 5-10-5Zm4 2v5c3 3 9 3 12 0v-5m4-2v6',
  students: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  departments: 'M3 21h18M5 21V7l7-4 7 4v14m-7 0v-4m-3-7h.01M15 10h.01M9 14h.01M15 14h.01',
  courses: 'M12 6a8 8 0 0 0-9-2v15a9 9 0 0 1 9 2 9 9 0 0 1 9-2V4a8 8 0 0 0-9 2Zm0 0v15',
};

export default function DashboardIcon({ name }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
