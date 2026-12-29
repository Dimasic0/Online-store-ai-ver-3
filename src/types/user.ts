export interface IUser {
  id: number
  email: string
  name: string
}

export interface IAuthResponse {
  user: IUser
  token: string
}

export interface ILoginPayload {
  email: string
  password: string
}

export interface IRegisterPayload {
  email: string
  name: string
  password: string
}