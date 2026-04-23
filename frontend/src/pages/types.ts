export type ProjectPublic = {
  id: number
  code: string
  title: string
  project_type: string | null
  location: string | null
  budget: number | null
  status: string | null
  progress_percent: number | null
  description: string | null
  design_file_path: string | null
  created_at: string
}

export type LaravelPaginator<T> = {
  current_page: number
  data: T[]
  first_page_url: string | null
  from: number | null
  last_page: number
  last_page_url: string | null
  next_page_url: string | null
  path: string
  per_page: number
  prev_page_url: string | null
  to: number | null
  total: number
}

export type DashboardResponse = {
  stats: {
    projects: number
    workers: number
    bookings: number
    totalCost: number
  }
  charts: {
    bookingsByMonth: Array<{
      month: string
      count: number
    }>
  }
  recent: {
    bookings: Array<{
      id: number
      status: string
      location: string
      user: { id: number; name: string; email: string } | null
      project: { id: number; code: string; title: string } | null
    }>
    projects: Array<{
      id: number
      code: string
      title: string
      status: string | null
      progress_percent: number | null
    }>
  }
}
