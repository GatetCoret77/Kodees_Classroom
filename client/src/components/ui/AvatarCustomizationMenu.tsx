interface AvatarCustomizationOption<Id extends string> {
  id: Id
  label: string
  image: string
}

interface AvatarCustomizationMenuProps<Color extends string, Expression extends string> {
  colors: AvatarCustomizationOption<Color>[]
  expressions: AvatarCustomizationOption<Expression>[]
  selectedColor: Color
  selectedExpression: Expression
  onColorChange: (color: Color) => void
  onExpressionChange: (expression: Expression) => void
}

export default function AvatarCustomizationMenu<Color extends string, Expression extends string>({
  colors,
  expressions,
  selectedColor,
  selectedExpression,
  onColorChange,
  onExpressionChange,
}: AvatarCustomizationMenuProps<Color, Expression>) {
  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="text-xs font-semibold text-ide-text">Color</legend>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {colors.map((color) => (
            <button
              key={color.id}
              type="button"
              aria-label={`Color ${color.label}`}
              aria-pressed={selectedColor === color.id}
              title={color.label}
              onClick={() => onColorChange(color.id)}
              className={`grid size-12 place-items-center rounded-xl border bg-ide-bg transition hover:border-ide-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ide-accent ${
                selectedColor === color.id ? 'border-ide-accent ring-2 ring-ide-accent/40' : 'border-ide-border'
              }`}
            >
              <img src={color.image} alt="" className="size-10 object-contain" />
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-xs font-semibold text-ide-text">Expresión</legend>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {expressions.map((expression) => (
            <button
              key={expression.id}
              type="button"
              aria-label={`Expresión ${expression.label}`}
              aria-pressed={selectedExpression === expression.id}
              title={expression.label}
              onClick={() => onExpressionChange(expression.id)}
              className={`grid size-12 place-items-center rounded-xl border bg-ide-bg transition hover:border-ide-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ide-accent ${
                selectedExpression === expression.id ? 'border-ide-accent ring-2 ring-ide-accent/40' : 'border-ide-border'
              }`}
            >
              <img src={expression.image} alt="" className="size-10 object-contain" />
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  )
}