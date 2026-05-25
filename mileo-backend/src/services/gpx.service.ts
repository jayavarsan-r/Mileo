import { parseGpx } from '@/lib/gpx-parser';
import { createRide } from './ride.service';
import type { CreateRideInput } from '@/validators/ride.validators';

export interface GpxImportSummary {
  imported: number;
  failed: number;
  errors: string[];
  rideIds: string[];
}

export async function importGpxFiles(
  userId: string,
  files: Array<{ name: string; buffer: Buffer }>,
  vehicleType: 'motorcycle' | 'bicycle' | 'ebike' | 'other',
): Promise<GpxImportSummary> {
  const summary: GpxImportSummary = { imported: 0, failed: 0, errors: [], rideIds: [] };
  for (const f of files) {
    try {
      const parsed = parseGpx(f.buffer.toString('utf8'));
      const input: CreateRideInput = {
        source: 'gpx',
        started_at: parsed.startedAt.toISOString(),
        ended_at: parsed.endedAt.toISOString(),
        vehicle_type: vehicleType,
        track: {
          type: 'LineString',
          coordinates: parsed.track,
        },
      };
      const ride = await createRide(userId, input);
      summary.imported += 1;
      summary.rideIds.push(ride.id);
    } catch (err) {
      summary.failed += 1;
      summary.errors.push(`${f.name}: ${err instanceof Error ? err.message : 'parse error'}`);
    }
  }
  return summary;
}
