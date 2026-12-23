// E2E-SA Roslyn analyzer: E2ESA001
// Controllers must not reference DbContext directly. Use the Repository Pattern.

using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

[DiagnosticAnalyzer(LanguageNames.CSharp)]
public class ControllerMustNotUseDbContextAnalyzer : DiagnosticAnalyzer
{
    public const string DiagnosticId = "E2ESA001";

    private static readonly LocalizableString Title =
        "Controllers must not use DbContext directly";

    private static readonly LocalizableString MessageFormat =
        "Controller '{0}' references DbContext. Use the Repository Pattern instead.";

    private static readonly LocalizableString Category = "Architecture";

    private static readonly DiagnosticDescriptor Rule = new(
        DiagnosticId,
        Title,
        MessageFormat,
        Category,
        DiagnosticSeverity.Error,
        isEnabledByDefault: true,
        description: "The constitution requires all data access to go through repositories.");

    public override ImmutableArray<DiagnosticDescriptor> SupportedDiagnostics =>
        ImmutableArray.Create(Rule);

    public override void Initialize(AnalysisContext context)
    {
        context.ConfigureGeneratedCodeAnalysis(GeneratedCodeAnalysisFlags.None);
        context.EnableConcurrentExecution();
        context.RegisterSyntaxNodeAction(AnalyzeNode, SyntaxKind.ClassDeclaration);
    }

    private void AnalyzeNode(SyntaxNodeAnalysisContext context)
    {
        var classDeclaration = (ClassDeclarationSyntax)context.Node;
        var className = classDeclaration.Identifier.Text;

        if (!className.EndsWith("Controller")) return;

        var semanticModel = context.SemanticModel;
        var classSymbol = semanticModel.GetDeclaredSymbol(classDeclaration);
        if (classSymbol == null) return;

        foreach (var member in classSymbol.GetMembers())
        {
            if (member is IFieldSymbol field && field.Type.Name.Contains("DbContext"))
            {
                var diagnostic = Diagnostic.Create(Rule, classDeclaration.GetLocation(), className);
                context.ReportDiagnostic(diagnostic);
                return;
            }
        }
    }
}