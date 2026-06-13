import { loadEnvConfig } from '@next/env';
import { runIngestionPipeline } from '../src/lib/data/ingest';

async function main() {
  loadEnvConfig(process.cwd());
  const result = await runIngestionPipeline();
  console.log(JSON.stringify(result, null, 2));
}
main().catch(console.error);
