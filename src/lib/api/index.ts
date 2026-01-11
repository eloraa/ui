export const defaultHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  'User-Agent': 'insomnia/11.1.0',
};

export interface ApiRequestInit extends RequestInit {
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  intercept?: boolean;
}

type ApiMethod = (input: string | URL | Request, init?: ApiRequestInit) => Promise<Response>;

// async function handleApiResponse(response: Response): Promise<Response> {
//   if (!response.ok) {
//     try {
//       const clonedResponse = response.clone();
//       const responseText = await clonedResponse.text();
//       const errorData = JSON.parse(responseText);

//       if (errorData.status === 'error' && errorData.message === 'Your account is locked. Please contact support.') {
//         if (typeof window === 'undefined') {
//           redirect('/locked');
//         } else {
//           window.location.href = '/locked';
//         }
//       }
//     } catch (error) {
//       console.log(error);
//     }
//   }

//   return response;
// }

function buildUrl(input: string | URL | Request, init?: ApiRequestInit) {
  const url = input instanceof Request ? input.url : input.toString();

  // If no params, return the URL as-is (fetch handles relative URLs)
  if (!init?.params) {
    return url;
  }

  // For params, construct URL with current origin as base if relative
  const isAbsolute = /^https?:\/\//i.test(url);
  const base = isAbsolute ? undefined : (typeof window !== 'undefined' ? window.location.origin : undefined);
  const urlObj = new URL(url, base);

  Object.entries(init.params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      urlObj.searchParams.append(key, String(value));
    }
  });

  return urlObj.toString();
}

function buildHeaders(init?: ApiRequestInit) {
  let headers: Record<string, string> = { ...defaultHeaders, ...(init?.headers || {}) };
  if (init?.body instanceof FormData) {
    const { ['Content-Type']: contentType, ...rest } = headers;
    // contentType is unused but destructured to remove it from headers
    void contentType;
    headers = rest;
  }
  return headers;
}

async function makeRequest(method: string, input: string | URL | Request, init?: ApiRequestInit): Promise<Response> {
  const response = await fetch(buildUrl(input, init), {
    ...init,
    method: method.toUpperCase(),
    headers: buildHeaders(init),
  });

  return response;
}

const createApiMethod =
  (method: string): ApiMethod =>
  (input, init) =>
    makeRequest(method, input, init);

export const api: Record<string, ApiMethod> = {
  get: createApiMethod('GET'),
  post: createApiMethod('POST'),
  put: createApiMethod('PUT'),
  patch: createApiMethod('PATCH'),
  delete: createApiMethod('DELETE'),
};
