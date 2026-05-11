import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json());

// CORS Middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

/**
 * Example Express Rest API endpoints can be defined here.
 */
app.get('/batches', (req, res) => {
  res.json({
    data: [
      { id: 101, filePath: 'uploads/batch_gamma.csv', totalCount: 150, createdAt: '2024-05-10T10:00:00Z' },
      { id: 102, filePath: 'uploads/batch_delta.csv', totalCount: 200, createdAt: '2024-05-11T14:30:00Z' }
    ]
  });
});


app.get('/batches/:id/records', (req, res) => {
  const { id } = req.params;
  res.json({
    data: [
      { id: 1, batchId: id, deliverName: 'John Doe', districtName: 'District A', dCoordinates: '12.97, 77.59', sellerPersonCount: 2 },
      { id: 2, batchId: id, deliverName: 'Jane Smith', districtName: 'District B', dCoordinates: '12.98, 77.60', sellerPersonCount: 1 }
    ]
  });
});


app.post('/batches/:id/calculate-sp', (req, res) => {
  res.json({ success: true, message: 'Calculated full batch SP' });
});

app.post('/batches/records/:id/calculate-sp', (req, res) => {
  res.json({ success: true, message: 'Calculated single record SP' });
});

app.post('/sp-records/availability', (req, res) => {
  const { latitude, longitude, radius } = req.body;
  res.json({
    data: {
      sp_count: 5,
      latitude: latitude || 12.9716,
      longitude: longitude || 77.5946,
      radius: radius || 10,
      sp_ids: ['SP-001', 'SP-002', 'SP-003', 'SP-004', 'SP-005']
    }
  });
});

app.post('/batches/upload', (req, res) => {
  res.json({ success: true, message: 'Batch uploaded successfully' });
});

app.post('/sp-records/upload', (req, res) => {
  res.json({ success: true, message: 'SP records uploaded successfully' });
});

app.post('/sp-records', (req, res) => {
  res.json([
    { id: 'SP-1001', name: 'Agent X', area: 'Downtown', status: 'Available' },
    { id: 'SP-1002', name: 'Agent Y', area: 'Uptown', status: 'On Duty' },
    { id: 'SP-1003', name: 'Agent Z', area: 'Suburbs', status: 'Available' }
  ]);
});


/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 3000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
