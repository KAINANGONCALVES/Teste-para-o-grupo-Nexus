import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Lock, Mail, Eye, EyeOff, AlertCircle, Loader2, ShieldCheck, Users, Phone, AlertTriangle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const schema = z.object({
  email: z.string().email({ message: 'Email inválido' }),
  password: z.string().min(1, { message: 'Preencha a senha' }),
  remember: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: false },
    mode: 'onChange',
    reValidateMode: 'onChange',
  });
  const emailValue = watch('email');
  const emailInvalid = !!errors.email && !!emailValue;

  const onSubmit = async (data: FormData) => {
    await new Promise(r => setTimeout(r, 600));
    toast.success('Bem-vindo(a)!');
    navigate('/home');
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="card-dashboard">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary">
              <span className="text-2xl font-bold text-primary-foreground">₿</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground">CryptoDash</h1>
            <p className="mt-1 text-sm text-muted-foreground">Acesse sua conta</p>
          </div>

          {!!errors.email && !!emailValue && (
            <Alert variant="destructive" className="mb-4 bg-destructive/10">
              <AlertCircle className="h-5 w-5" />
              <div>
                <AlertTitle>Email inválido</AlertTitle>
                <AlertDescription>O email digitado não é válido</AlertDescription>
              </div>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  aria-invalid={emailInvalid}
                  className={`pl-10 ${emailInvalid ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  {...register('email')}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Use um e-mail no formato nome@dominio</p>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Senha"
                  className="pl-10 pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword(s => !s)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                {errors.password?.message && (
                  <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Checkbox {...register('remember')} />
                  Lembrar-me
                </label>
                <Link to="/forgot" className="text-sm text-primary hover:underline">Esqueci minha senha</Link>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  'Entrar'
                )}
              </Button>
            </form>

            <div className="mt-6 rounded-xl border bg-muted p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <p className="text-sm font-medium text-foreground">Plataforma segura e moderna</p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Seus dados são protegidos e a autenticação é rápida e confiável.
              </p>
            </div>
        </div>
      </div>
      <footer className="mt-6 w-full max-w-md">
        <div className="rounded-xl border bg-card divide-y">
          <div className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-medium text-foreground">Quem somos</h4>
            </div>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              A CryptoDash é uma plataforma de gestão de criptoativos criada por profissionais de tecnologia e mercado
              financeiro. Foco em segurança, transparência e experiência confiável.
            </p>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-medium text-foreground">SAC</h4>
            </div>
            <p className="mt-2 text-sm text-foreground">
              <span className="text-muted-foreground">0800</span> <span className="font-medium">777 2026</span>
            </p>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-medium text-foreground">Relatar um problema</h4>
            </div>
            <AlertDialog>
              <AlertDialogTrigger className="mt-2 text-xs text-primary underline">
                Abrir formulário
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Relatar um problema</AlertDialogTitle>
                  <AlertDialogDescription>
                    Envie detalhes para{' '}
                    <a href="mailto:suporte@cryptodash.com" className="text-primary underline">
                      suporte@cryptodash.com
                    </a>{' '}
                    ou ligue <span className="font-medium text-foreground">0800 777 2026</span>.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Fechar</AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Login;
