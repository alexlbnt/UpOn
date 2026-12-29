interface AuthEmailProps {
  greetingName: string;
  paragraphs: string[];
  action: { label: string; url: string };
  footer: string;
}

const text = { color: '#1f2937', fontSize: 16, lineHeight: '24px' };

/** Modelo único dos e-mails de conta. Estilos inline: muitos clientes ignoram `<style>`. */
export function AuthEmail({ greetingName, paragraphs, action, footer }: AuthEmailProps) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, padding: 24, fontFamily: 'Arial, Helvetica, sans-serif' }}>
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <h1 style={{ ...text, fontSize: 24, lineHeight: '32px' }}>UPON</h1>
          <p style={text}>{greetingName ? `Olá, ${greetingName}!` : 'Olá!'}</p>
          {paragraphs.map((paragraph) => (
            <p key={paragraph} style={text}>
              {paragraph}
            </p>
          ))}
          <p style={{ margin: '24px 0' }}>
            <a
              href={action.url}
              style={{
                display: 'inline-block',
                padding: '12px 24px',
                borderRadius: 8,
                backgroundColor: '#111827',
                color: '#ffffff',
                fontSize: 16,
                textDecoration: 'none',
              }}
            >
              {action.label}
            </a>
          </p>
          <p style={{ ...text, color: '#4b5563', fontSize: 14 }}>{footer}</p>
        </div>
      </body>
    </html>
  );
}
