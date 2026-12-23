# ADR Verification Analyzers (Pro)

Two analyzers enforce the E2E-SA constitution at compile/lint time.

## Roslyn Analyzer (C#)

Rule **E2ESA001**: Controllers must not reference `DbContext` directly. Use the Repository Pattern.

1. Copy `scripts/roslyn-analyzer-controller-dbcontext.cs` into a class library project (e.g., `YourProject.Analyzers`).
2. Add the required packages to that project:

   ```
   dotnet add package Microsoft.CodeAnalysis.CSharp
   dotnet add package Microsoft.CodeAnalysis.Analyzers
   ```

3. Reference the analyzer project from your API project:

   ```xml
   <ItemGroup>
     <ProjectReference Include="..\YourProject.Analyzers\YourProject.Analyzers.csproj"
                       OutputItemType="Analyzer"
                       ReferenceOutputAssembly="false" />
   </ItemGroup>
   ```

4. Configure severity in `.editorconfig`:

   ```
   dotnet_diagnostic.E2ESA001.severity = error
   ```

5. Build. Violations appear as compile errors.

## ESLint Rule (TypeScript/Angular)

Rule **no-plain-properties-for-state**: Components must use Signals for state, not plain properties.

1. Copy `scripts/eslint-rule-no-plain-state.js` into your project's `eslint-rules/` folder.
2. Add the rule to your ESLint config (e.g., `eslint.config.mjs`):

   ```js
   import noPlainState from './eslint-rules/no-plain-state.js';

   export default [
     {
       plugins: {
         'e2e-sa': {
           rules: {
             'no-plain-properties-for-state': noPlainState,
           },
         },
       },
       rules: {
         'e2e-sa/no-plain-properties-for-state': 'error',
       },
     },
   ];
   ```

3. Run `npm run lint`. Violations appear as lint errors.