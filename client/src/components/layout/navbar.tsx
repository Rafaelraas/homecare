import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Heart, User, Settings, LogOut, Shield, Calendar } from "lucide-react";
import { Link } from "wouter";

export default function Navbar() {
  const { user, logoutMutation } = useAuth();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const getDashboardLink = () => {
    switch (user?.role) {
      case 'professional':
        return '/professional-dashboard';
      case 'admin':
        return '/admin';
      default:
        return '/';
    }
  };

  return (
    <nav className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center" data-testid="link-home">
              <Heart className="text-primary text-2xl mr-2" />
              <span className="text-2xl font-bold text-foreground">HomeCare</span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/search" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-search">
              Encontrar Profissionais
            </Link>
            {user?.role === 'client' && (
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Meus Agendamentos
              </Link>
            )}
            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
              Como Funciona
            </Link>
            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
              Contato
            </Link>
          </div>
          
          <div className="flex items-center space-x-3">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full" data-testid="button-user-menu">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src="#" alt={`${user.firstName} ${user.lastName}`} />
                      <AvatarFallback>
                        {user.firstName[0]}{user.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{user.firstName} {user.lastName}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={getDashboardLink()} className="w-full cursor-pointer" data-testid="link-dashboard">
                      {user.role === 'professional' && <Calendar className="mr-2 h-4 w-4" />}
                      {user.role === 'admin' && <Shield className="mr-2 h-4 w-4" />}
                      {user.role === 'client' && <User className="mr-2 h-4 w-4" />}
                      {user.role === 'professional' ? 'Painel Profissional' : user.role === 'admin' ? 'Painel Admin' : 'Meu Perfil'}
                    </Link>
                  </DropdownMenuItem>
                  {user.role === 'professional' && (
                    <DropdownMenuItem asChild>
                      <Link href="/professional-setup" className="w-full cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Configurar Perfil
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer" data-testid="button-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link href="/auth">
                  <Button variant="ghost" data-testid="button-login">
                    Entrar
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button data-testid="button-register">
                    Cadastrar
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
