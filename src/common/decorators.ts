import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsISO8601, Matches, ValidateIf } from 'class-validator';

/** Remove espaços das pontas de textos antes da validação. */
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

/** Campo que pode ser omitido, mas não pode ser `null`. */
export const IsOmittable = () =>
  ValidateIf((_object, value) => value !== undefined);

const DATE_FORMAT =
  /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2}))?$/;

/** Data (`2026-12-01`) ou data e hora com fuso (`2026-12-01T10:00:00Z`). */
export const IsDateInput = () =>
  applyDecorators(
    IsISO8601({ strict: true }),
    Matches(DATE_FORMAT, {
      message:
        '$property must be a date (YYYY-MM-DD) or a date-time with time zone',
    }),
  );
