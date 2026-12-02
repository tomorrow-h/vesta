export default function FormField({ label, id, multiline = false, className = '', ...props }) {
  const controlClass = [
    'site-field__control',
    multiline && 'site-field__control--multiline',
    className,
  ].filter(Boolean).join(' ')

  return (
    <div className="site-field">
      <label className="site-field__label" htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea id={id} name={id} className={controlClass} rows={5} {...props} />
      ) : (
        <input id={id} name={id} className={controlClass} {...props} />
      )}
    </div>
  )
}
