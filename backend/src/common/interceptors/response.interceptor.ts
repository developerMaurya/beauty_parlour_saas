import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

function serializeDecimalShape(rec: Record<string, unknown>): number | null {
  if (typeof rec.toNumber === 'function') {
    const num = Number((rec as { toNumber: () => number }).toNumber());
    if (Number.isFinite(num)) return num;
  }
  if (Array.isArray(rec.d) && typeof rec.e === 'number') {
    const sign = rec.s === -1 ? -1 : 1;
    const digits = (rec.d as number[])
      .map((part, idx) => (idx === 0 ? String(part) : String(part).padStart(7, '0')))
      .join('');
    const intDigits = rec.e + 1;
    const str =
      intDigits <= 0
        ? `0.${'0'.repeat(Math.abs(intDigits))}${digits}`
        : digits.length <= intDigits
          ? `${digits}${'0'.repeat(intDigits - digits.length)}`
          : `${digits.slice(0, intDigits)}.${digits.slice(intDigits)}`;
    const num = Number(str) * sign;
    return Number.isFinite(num) ? num : 0;
  }
  return null;
}

function serializeDecimals(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      return value.map(serializeDecimals);
    }
    const rec = value as Record<string, unknown>;
    if (
      (typeof rec.toNumber === 'function' && 'd' in rec && 'e' in rec) ||
      (typeof rec.s === 'number' && typeof rec.e === 'number' && Array.isArray(rec.d) && Object.keys(rec).length <= 3)
    ) {
      const n = serializeDecimalShape(rec);
      if (n !== null) return n;
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rec)) {
      out[k] = serializeDecimals(v);
    }
    return out;
  }
  return value;
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((payload) => {
        const clean = serializeDecimals(payload);
        if (
          clean &&
          typeof clean === 'object' &&
          'success' in (clean as Record<string, unknown>)
        ) {
          return clean;
        }
        return {
          success: true,
          message: 'Success',
          data: clean,
        };
      }),
    );
  }
}

