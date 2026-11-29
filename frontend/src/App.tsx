
import { useEffect, useState } from 'react';
import {
  Activity, ShieldCheck, Zap, Gauge, Play, RefreshCw,
  CheckCircle2, XCircle, AlertTriangle, ArrowUpRight,
  Terminal, Boxes, FileCode2, Radio, WandSparkles,
  Clock, History, Code2
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001';

type Page =
  | 'overview'
  | 'runner'
  | 'contracts'
  | 'generator'
  | 'performance'
  | 'monitoring';

type Run = {
  id: number;
  name: string;
  url: string;
  method: string;
  status: string;
  status_code: number | null;
  duration_ms: number | null;
  created_at: string;
};

type Summary = {
  total_runs?: number;
  passed?: number;
  failed?: number;
  errors?: number;
  pass_rate?: number;
  average_response_ms?: number | null;
};

const navigation = [
  { id: 'overview', label: 'Overview', icon: Boxes },
  { id: 'runner', label: 'Test runner', icon: Play },
  { id: 'contracts', label: 'Contract guardian', icon: ShieldCheck },
  { id: 'generator', label: 'Test generator', icon: WandSparkles },
  { id: 'monitoring', label: 'Live monitoring', icon: Radio },
  { id: 'performance', label: 'Performance lab', icon: Gauge }
] as const;

export default function App() {
  const [page, setPage] = useState<Page>('overview');

  const [runs, setRuns] = useState<Run[]>([]);
  const [summary, setSummary] = useState<Summary>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Test runner fields
  const [testName, setTestName] = useState('TestPilot API Test');
  const [url, setUrl] = useState('http://localhost:8001/health');
  const [method, setMethod] = useState('GET');
  const [expected, setExpected] = useState('200');
  const [headers, setHeaders] = useState('{}');
  const [params, setParams] = useState('{}');
  const [body, setBody] = useState('{}');
  const [jsonPath, setJsonPath] = useState('');
  const [equals, setEquals] = useState('');
  const [maxResponse, setMaxResponse] = useState('');

  // Contract guardian fields
  const [contractName, setContractName] = useState('TestPilot Demo API');
  const [schemaText, setSchemaText] = useState(
    JSON.stringify({
      type: 'object',
      properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        email: { type: 'string' }
      },
      required: ['id', 'name']
    }, null, 2)
  );
  const [contractResult, setContractResult] = useState<any>(null);
  const [contractHistory, setContractHistory] = useState<any[]>([]);

  // Test generator fields
  const [generatorPath, setGeneratorPath] = useState('/users/{user_id}');
  const [operationText, setOperationText] = useState(
    JSON.stringify({
      get: {
        parameters: [
          {
            name: 'user_id',
            in: 'path',
            required: true,
            schema: { type: 'integer' }
          }
        ],
        responses: {
          '200': { description: 'Successful response' },
          '404': { description: 'User not found' }
        }
      }
    }, null, 2)
  );
  const [generated, setGenerated] = useState<any>(null);

  async function refresh() {
    try {
      const [runsResponse, summaryResponse] = await Promise.all([
        fetch(`${API}/api/v1/runs`),
        fetch(`${API}/api/v1/analytics/summary`)
      ]);

      if (!runsResponse.ok || !summaryResponse.ok) {
        throw new Error('Backend request failed');
      }

      const runsData = await runsResponse.json();
      const summaryData = await summaryResponse.json();

      const records: Run[] = Array.isArray(runsData)
        ? runsData
        : Array.isArray(runsData.value)
          ? runsData.value
          : Array.isArray(runsData.items)
            ? runsData.items
            : [];

      setRuns(records);
      setSummary(summaryData);
      setError('');
    } catch (err) {
      console.error('Dashboard refresh failed:', err);
      setError('Unable to load dashboard data. Check that the backend is running.');
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function parseObject(value: string, label: string) {
    const parsed = JSON.parse(value || '{}');

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error(`${label} must be a JSON object.`);
    }

    return parsed;
  }

  async function executeTest(performanceMode = false) {
    setBusy(true);
    setResult(null);
    setError('');

    try {
      const parsedHeaders = parseObject(headers, 'Headers');
      const parsedParams = parseObject(params, 'Query parameters');

      let parsedBody: any = null;

      if (['POST', 'PUT', 'PATCH'].includes(method)) {
        parsedBody = JSON.parse(body || '{}');
      }

      const assertions: any = {};

      if (expected.trim()) {
        assertions.status_code = Number(expected);
      }

      if (jsonPath.trim()) {
        assertions.json_path = jsonPath.trim();

        try {
          assertions.equals = JSON.parse(equals);
        } catch {
          assertions.equals = equals;
        }
      }

      if (maxResponse.trim()) {
        assertions.max_response_ms = Number(maxResponse);
      }

      const response = await fetch(`${API}/api/v1/tests/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: performanceMode ? 'Performance check' : testName,
          url,
          method,
          headers: parsedHeaders,
          params: parsedParams,
          body: parsedBody,
          assertions
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Test execution failed');
      }

      setResult(data);
      await refresh();
    } catch (err: any) {
      setError(err.message || 'Unable to execute test.');
    } finally {
      setBusy(false);
    }
  }

  async function saveContract() {
    setBusy(true);
    setContractResult(null);
    setError('');

    try {
      const schema = JSON.parse(schemaText);

      const response = await fetch(`${API}/api/v1/contracts/snapshot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: contractName, schema })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Contract snapshot failed');
      }

      setContractResult(data);

      const historyResponse = await fetch(
        `${API}/api/v1/contracts/${encodeURIComponent(contractName)}/history`
      );

      if (historyResponse.ok) {
        setContractHistory(await historyResponse.json());
      }
    } catch (err: any) {
      setError(err.message || 'Unable to save contract.');
    } finally {
      setBusy(false);
    }
  }

  async function generateTests() {
    setBusy(true);
    setGenerated(null);
    setError('');

    try {
      const operation = JSON.parse(operationText);

      const response = await fetch(`${API}/api/v1/tests/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: generatorPath,
          operation
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Test generation failed');
      }

      setGenerated(data);
    } catch (err: any) {
      setError(err.message || 'Unable to generate test cases.');
    } finally {
      setBusy(false);
    }
  }

  function navigate(next: Page) {
    setPage(next);
    setError('');
    setResult(null);
  }

  const pageTitle = navigation.find(item => item.id === page)?.label ?? 'Overview';

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandmark"><Activity /></div>
          <div>
            <b>TESTPILOT</b>
            <small>QUALITY INTELLIGENCE</small>
          </div>
        </div>

        <div className="navlabel">WORKSPACE</div>

        {navigation.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`nav ${page === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}

        <div className="sidebottom">
          <div className="avatar">TP</div>
          <div>
            <b>Local workspace</b>
            <small>Community edition</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <span className="eyebrow">API QUALITY PLATFORM / {pageTitle.toUpperCase()}</span>
            <h1>{page === 'overview' ? 'Quality command center' : pageTitle}</h1>
            <p>Detect regressions. Understand failures. Ship with confidence.</p>
          </div>

          <button className="ghost" onClick={refresh}>
            <RefreshCw size={15} /> Refresh
          </button>
        </header>

        {error && (
          <div className="notice">
            <AlertTriangle size={17} /> {error}
          </div>
        )}

        {page === 'overview' && (
          <>
            <section className="metrics">
              <Metric icon={<Activity />} label="Total test runs" value={summary.total_runs ?? '—'} hint="Recorded executions" />
              <Metric icon={<CheckCircle2 />} label="Pass rate" value={`${summary.pass_rate ?? 0}%`} hint={`${summary.passed ?? 0} passed`} />
              <Metric icon={<Zap />} label="Avg. response" value={summary.average_response_ms == null ? '—' : `${summary.average_response_ms} ms`} hint="Across recorded runs" />
              <Metric icon={<XCircle />} label="Failed / errors" value={(summary.failed ?? 0) + (summary.errors ?? 0)} hint="Needs investigation" />
            </section>

            <section className="grid">
              <div className="panel">
                <div className="panelhead">
                  <div>
                    <span className="eyebrow">WORKSPACE</span>
                    <h2>Quality tools</h2>
                  </div>
                </div>

                <div className="quicklinks">
                  <button className="quicklink" onClick={() => navigate('runner')}>
                    <Play /> <span><b>Test Runner</b><small>Execute API tests and assertions</small></span>
                    <ArrowUpRight />
                  </button>
                  <button className="quicklink" onClick={() => navigate('contracts')}>
                    <ShieldCheck /> <span><b>Contract Guardian</b><small>Detect schema changes</small></span>
                    <ArrowUpRight />
                  </button>
                  <button className="quicklink" onClick={() => navigate('generator')}>
                    <WandSparkles /> <span><b>Test Generator</b><small>Create baseline test cases</small></span>
                    <ArrowUpRight />
                  </button>
                  <button className="quicklink" onClick={() => navigate('performance')}>
                    <Gauge /> <span><b>Performance Lab</b><small>Check response-time limits</small></span>
                    <ArrowUpRight />
                  </button>
                </div>
              </div>

              <HistoryPanel runs={runs} />
            </section>
          </>
        )}

        {page === 'runner' && (
          <section className="panel runner">
            <div className="panelhead">
              <div><span className="eyebrow">LIVE EXECUTION</span><h2>API test configuration</h2></div>
              <span className="pill"><i /> ENGINE READY</span>
            </div>

            <p className="muted">Send an HTTP request to an API you own or are authorized to test.</p>

            <label>Test name</label>
            <input value={testName} onChange={e => setTestName(e.target.value)} />

            <label>Target URL</label>
            <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://api.example.com/health" />

            <div className="fields">
              <div>
                <label>HTTP method</label>
                <select value={method} onChange={e => setMethod(e.target.value)}>
                  {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>Expected status code</label>
                <input type="number" value={expected} onChange={e => setExpected(e.target.value)} />
              </div>
            </div>

            <label>Headers (JSON)</label>
            <textarea rows={3} value={headers} onChange={e => setHeaders(e.target.value)} />

            <label>Query parameters (JSON)</label>
            <textarea rows={3} value={params} onChange={e => setParams(e.target.value)} />

            {['POST', 'PUT', 'PATCH'].includes(method) && (
              <>
                <label>Request body (JSON)</label>
                <textarea rows={5} value={body} onChange={e => setBody(e.target.value)} />
              </>
            )}

            <div className="panelhead">
              <div><span className="eyebrow">ASSERTIONS</span><h2>Validation rules</h2></div>
            </div>

            <div className="fields">
              <div>
                <label>JSON path (optional)</label>
                <input value={jsonPath} onChange={e => setJsonPath(e.target.value)} placeholder="$.status" />
              </div>
              <div>
                <label>Expected JSON value</label>
                <input value={equals} onChange={e => setEquals(e.target.value)} placeholder="healthy or 123" />
              </div>
            </div>

            <label>Maximum response time in milliseconds (optional)</label>
            <input type="number" value={maxResponse} onChange={e => setMaxResponse(e.target.value)} placeholder="1000" />

            <button className="primary" disabled={busy || !url.trim()} onClick={() => executeTest()}>
              {busy ? <RefreshCw className="spin" size={16} /> : <Play size={16} />}
              {busy ? 'Executing test...' : 'Execute API test'}
            </button>

            {result && <ResultPanel result={result} />}
          </section>
        )}

        {page === 'contracts' && (
          <section className="panel">
            <div className="panelhead">
              <div><span className="eyebrow">SCHEMA INTELLIGENCE</span><h2>Contract snapshot</h2></div>
              <ShieldCheck />
            </div>

            <p className="muted">Save JSON schema versions and compare them to detect breaking changes.</p>

            <label>Contract name</label>
            <input value={contractName} onChange={e => setContractName(e.target.value)} />

            <label>JSON schema</label>
            <textarea className="codearea" rows={15} value={schemaText} onChange={e => setSchemaText(e.target.value)} />

            <button className="primary" disabled={busy || !contractName.trim()} onClick={saveContract}>
              {busy ? 'Saving...' : 'Save contract snapshot'}
            </button>

            {contractResult && (
              <div className="result">
                <h3>Snapshot saved — ID {contractResult.snapshot_id}</h3>
                <p>Breaking changes: <b>{contractResult.breaking_changes}</b></p>
                <p>Previous snapshot: {contractResult.previous_snapshot ?? 'First snapshot'}</p>
                {contractResult.changes?.length ? contractResult.changes.map((change: any, index: number) => (
                  <div className="assert" key={index}>
                    <span>{change.type}: {change.message}</span>
                    <small>{change.path}</small>
                  </div>
                )) : <p>No schema changes detected against the previous snapshot.</p>}
              </div>
            )}

            {contractHistory.length > 0 && (
              <>
                <h3>Snapshot history</h3>
                {contractHistory.map(item => (
                  <div className="assert" key={item.id}>
                    <span>Snapshot #{item.id}</span>
                    <small>{item.created_at}</small>
                  </div>
                ))}
              </>
            )}
          </section>
        )}

        {page === 'generator' && (
          <section className="panel">
            <div className="panelhead">
              <div><span className="eyebrow">AUTOMATED TEST DESIGN</span><h2>OpenAPI test generator</h2></div>
              <WandSparkles />
            </div>

            <p className="muted">Generate deterministic starter cases from an OpenAPI path-item object.</p>

            <label>API path</label>
            <input value={generatorPath} onChange={e => setGeneratorPath(e.target.value)} />

            <label>OpenAPI path-item JSON</label>
            <textarea className="codearea" rows={15} value={operationText} onChange={e => setOperationText(e.target.value)} />

            <button className="primary" disabled={busy} onClick={generateTests}>
              {busy ? 'Generating...' : 'Generate test cases'}
            </button>

            {generated && (
              <div className="result">
                <h3>Generated {generated.cases?.length ?? 0} test cases</h3>
                <p>{generated.notice}</p>
                <span className="tag">{generated.generation_mode}</span>

                {generated.cases?.map((test: any, index: number) => (
                  <div className="generatedcase" key={index}>
                    <b>{index + 1}. {test.name}</b>
                    <p>{test.method} {test.path}</p>
                    <p>Category: {test.category} · Expected status: {test.expected_status}</p>
                    <small>{test.rationale}</small>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {page === 'performance' && (
          <section className="panel runner">
            <div className="panelhead">
              <div><span className="eyebrow">RESPONSE TIME ANALYSIS</span><h2>Performance check</h2></div>
              <Gauge />
            </div>

            <p className="muted">Execute a request and fail the test if it exceeds your response-time threshold.</p>

            <label>Target URL</label>
            <input value={url} onChange={e => setUrl(e.target.value)} />

            <div className="fields">
              <div>
                <label>HTTP method</label>
                <select value={method} onChange={e => setMethod(e.target.value)}>
                  {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>Maximum response time (ms)</label>
                <input type="number" value={maxResponse} onChange={e => setMaxResponse(e.target.value)} placeholder="1000" />
              </div>
            </div>

            <label>Expected status code</label>
            <input type="number" value={expected} onChange={e => setExpected(e.target.value)} />

            <button className="primary" disabled={busy || !url.trim() || !maxResponse.trim()} onClick={() => executeTest(true)}>
              {busy ? 'Measuring...' : 'Run performance check'}
            </button>

            {result && <ResultPanel result={result} />}
          </section>
        )}

        {page === 'monitoring' && (
          <>
            <section className="metrics">
              <Metric icon={<Activity />} label="Recorded executions" value={summary.total_runs ?? 0} hint="Stored test runs" />
              <Metric icon={<CheckCircle2 />} label="Passed" value={summary.passed ?? 0} hint="Successful executions" />
              <Metric icon={<XCircle />} label="Failed" value={(summary.failed ?? 0) + (summary.errors ?? 0)} hint="Failed or errored runs" />
              <Metric icon={<Clock />} label="Average latency" value={summary.average_response_ms == null ? '—' : `${summary.average_response_ms} ms`} hint="Recorded average" />
            </section>
            <HistoryPanel runs={runs} />
            <p className="muted">This view reads saved execution history. Continuous live streaming and alerting are not implemented yet.</p>
          </>
        )}

        <footer>
          TESTPILOT AI
          <span>Built for reliable software delivery</span>
          <a href={`${API}/docs`} target="_blank" rel="noreferrer">
            API documentation <ArrowUpRight size={13} />
          </a>
        </footer>
      </main>
    </div>
  );
}

function Metric({ icon, label, value, hint }: any) {
  return (
    <div className="metric">
      <div className="metricicon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{hint}</small>
    </div>
  );
}

function HistoryPanel({ runs }: { runs: Run[] }) {
  return (
    <div className="panel">
      <div className="panelhead">
        <div><span className="eyebrow">RECENT ACTIVITY</span><h2>Execution history</h2></div>
        <span className="count">{runs.length} records</span>
      </div>

      {runs.length === 0 ? (
        <div className="empty">
          <Terminal size={25} />
          <b>No executions yet</b>
          <span>Run your first API check to populate history.</span>
        </div>
      ) : (
        <div className="tablewrap">
          <table>
            <thead>
              <tr><th>TEST</th><th>STATUS</th><th>CODE</th><th>LATENCY</th></tr>
            </thead>
            <tbody>
              {runs.slice(0, 15).map(item => (
                <tr key={item.id}>
                  <td>
                    <b>{item.name}</b>
                    <small>{item.method} · {item.url}</small>
                  </td>
                  <td><span className={`tag ${item.status}`}>{item.status}</span></td>
                  <td>{item.status_code ?? '—'}</td>
                  <td>{item.duration_ms == null ? '—' : `${item.duration_ms} ms`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ResultPanel({ result }: { result: any }) {
  return (
    <div className={`result ${result.status}`}>
      <div className="resulttop">
        <b>{result.status.toUpperCase()}</b>
        <span>{result.status_code ?? 'No status'} · {result.duration_ms} ms</span>
      </div>

      {result.error && <p>{result.error}</p>}

      {Object.entries(result.assertions || {}).map(([key, value]: any) => (
        <div className="assert" key={key}>
          <span>{value.passed ? '✓' : '×'} {key.replace('_', ' ')}</span>
          <small>{value.passed ? 'Passed' : 'Failed'}</small>
        </div>
      ))}

      <details>
        <summary>Response preview</summary>
        <pre>{result.response_excerpt || 'No response body'}</pre>
      </details>
    </div>
  );
}
