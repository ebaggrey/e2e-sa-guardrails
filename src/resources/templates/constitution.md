# Constitution v1 - 2026-01-01 - slices 0-0

<!--
E2E-SA SLICE COMPRESSION - SOURCE OF TRUTH
Header must match: ^# Constitution v\d+ - \d{4}-\d{2}-\d{2} - slices \d+-\d+
Body <=15 rules. Imperative bullets. Never weaken a rule. Flag conflicts.
-->

- Structure: Separate Frontend (src/web) and Backend (src/api).
- Frontend: Use Angular Standalone Components, Signals, and new Control Flow (@if, @for).
- Frontend: Manage state via Signals + RxJS. Do not use NgRx.
- Frontend: Use HTTP Interceptors to attach JWT to all outgoing API requests.
- Backend: Use ASP.NET Web API with FluentValidation.
- Backend: Use Repository Pattern over EF Core.
- Backend: All list endpoints must implement stable pagination.
- Backend: Never block API requests with external calls. Use BackgroundServices + Outbox.
- Security: Secrets must be loaded via Environment variables, never appsettings.
- Middleware: Implement global Exception Handling (ProblemDetails) and Serilog logging.
- Middleware: Enforce JWT Authentication/Authorization and strict CORS policies.
- Testing: Enforce .NET xUnit + Moq for backend tests; standard Angular specs for frontend.