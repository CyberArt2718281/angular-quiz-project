export interface SignUpResponse {
  error: boolean,
  user?: {
    id: number, email: string, lastName: string, password: string,
  }
  message: string
}
