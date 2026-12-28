import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

/** Provisória e desabilitada: o login entra na S1, com o schema do contrato. */
export function LoginPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1>Entrar</h1>
        </CardTitle>
        <CardDescription>O acesso ao painel ainda não está disponível.</CardDescription>
      </CardHeader>
      <CardContent>
        <form>
          <fieldset disabled className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" autoComplete="username" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" autoComplete="current-password" />
            </div>
            <Button type="submit">Entrar</Button>
          </fieldset>
        </form>
      </CardContent>
    </Card>
  );
}
