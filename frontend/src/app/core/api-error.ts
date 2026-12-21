import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { ApiError } from './models';

/** Text to show the user for any failed HTTP call. */
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'The server cannot be reached. Check that the Spring Boot API is running on port 8080.';
    }
    const body = error.error as Partial<ApiError> | null;
    if (body?.message) {
      return body.message;
    }
  }
  return 'Something went wrong. Try again.';
}

/** Shows field errors returned by the API under the matching form fields. */
export function applyServerErrors(form: FormGroup, error: unknown): void {
  if (!(error instanceof HttpErrorResponse)) {
    return;
  }
  const fields = (error.error as Partial<ApiError> | null)?.fieldErrors ?? {};
  for (const [name, message] of Object.entries(fields)) {
    const control = form.get(name);
    control?.setErrors({ server: message });
    control?.markAsTouched();
  }
}
