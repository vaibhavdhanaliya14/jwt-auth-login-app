import toast from 'react-hot-toast';

/** Maps Axios + API envelope into user-visible toast */
export function toastApiError(err, fallback = 'Something went wrong') {
  const msg =
    err?.response?.data?.message ||
    err?.response?.data?.errors?.join?.('; ') ||
    err?.message ||
    fallback;
  toast.error(typeof msg === 'string' ? msg : fallback);
}
