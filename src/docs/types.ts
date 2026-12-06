export interface EndpointParam {
  name: string
  type: string
  required?: boolean
  default?: string
  example?: string
  desc: string
}

export interface EndpointField {
  name: string
  type: string
  desc: string
}

export interface EndpointExample {
  title: string
  note?: string
  code: string
}

export interface EndpointDoc {
  id: string
  method: 'GET' | 'POST' | 'GET/POST'
  path: string
  summary: string
  encodings?: string[]
  params?: EndpointParam[]
  fields?: EndpointField[]
  sample?: string
  examples?: EndpointExample[]
  notes?: string[]
  degraded?: string
}

export interface DocGroup {
  id: string
  title: string
  desc: string
  endpoints: EndpointDoc[]
}
