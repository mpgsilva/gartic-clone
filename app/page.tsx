'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { AVATARES, CONFIG_PADRAO, gerarCodigoSala, type ConfiguracaoSala } from '@/lib/game-types';
import { Pencil, Users, Settings, Play, LogIn, Palette, Clock, Hash } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [codigoSala, setCodigoSala] = useState('');
  const [avatarSelecionado, setAvatarSelecionado] = useState(AVATARES[0]);
  const [erro, setErro] = useState('');
  const [config, setConfig] = useState<ConfiguracaoSala>(CONFIG_PADRAO);
  const [mostrarConfig, setMostrarConfig] = useState(false);

  const validarNome = (valor: string): boolean => {
    if (valor.length < 2) {
      setErro('Nome deve ter pelo menos 2 caracteres');
      return false;
    }
    if (valor.length > 15) {
      setErro('Nome deve ter no maximo 15 caracteres');
      return false;
    }
    setErro('');
    return true;
  };

  const handleCriarSala = () => {
    if (!validarNome(nome)) return;
    
    const codigo = gerarCodigoSala();
    // Salvar dados no sessionStorage para usar na pagina da sala
    sessionStorage.setItem('gartic_jogador', JSON.stringify({
      nome,
      avatar: avatarSelecionado,
      isHost: true,
    }));
    sessionStorage.setItem('gartic_config', JSON.stringify(config));
    
    router.push(`/sala/${codigo}`);
  };

  const handleEntrarSala = () => {
    if (!validarNome(nome)) return;
    
    if (codigoSala.length !== 6) {
      setErro('Codigo da sala deve ter 6 caracteres');
      return;
    }
    
    sessionStorage.setItem('gartic_jogador', JSON.stringify({
      nome,
      avatar: avatarSelecionado,
      isHost: false,
    }));
    
    router.push(`/sala/${codigoSala.toUpperCase()}`);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      {/* Logo e Titulo */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
            <Pencil className="w-8 h-8 text-primary-foreground" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-foreground tracking-tight">Gartic</h1>
        <p className="text-muted-foreground mt-1">Desenhe, adivinhe e divirta-se!</p>
      </div>

      {/* Card Principal */}
      <Card className="w-full max-w-md shadow-xl border-2">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-xl">Jogar Agora</CardTitle>
          <CardDescription>
            Crie uma nova sala ou entre em uma existente
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {/* Selecao de Avatar e Nome */}
          <FieldGroup className="mb-6">
            <Field>
              <FieldLabel>Seu Avatar</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {AVATARES.map((avatar) => (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() => setAvatarSelecionado(avatar)}
                    className={`w-10 h-10 text-xl rounded-full flex items-center justify-center transition-all ${
                      avatarSelecionado === avatar
                        ? 'bg-primary ring-2 ring-primary ring-offset-2 scale-110'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {avatar}
                  </button>
                ))}
              </div>
            </Field>

            <Field>
              <FieldLabel>Seu Nome</FieldLabel>
              <Input
                placeholder="Digite seu nome..."
                value={nome}
                onChange={(e) => {
                  setNome(e.target.value);
                  if (erro) setErro('');
                }}
                maxLength={15}
                className="text-center font-medium"
              />
              {erro && <FieldError>{erro}</FieldError>}
            </Field>
          </FieldGroup>

          {/* Tabs para Criar/Entrar */}
          <Tabs defaultValue="criar" className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="criar" className="flex-1 gap-2">
                <Play className="w-4 h-4" />
                Criar Sala
              </TabsTrigger>
              <TabsTrigger value="entrar" className="flex-1 gap-2">
                <LogIn className="w-4 h-4" />
                Entrar
              </TabsTrigger>
            </TabsList>

            <TabsContent value="criar" className="mt-4 space-y-4">
              {/* Botao para mostrar/esconder configuracoes */}
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => setMostrarConfig(!mostrarConfig)}
              >
                <Settings className="w-4 h-4" />
                {mostrarConfig ? 'Ocultar Configuracoes' : 'Configuracoes da Sala'}
              </Button>

              {/* Configuracoes */}
              {mostrarConfig && (
                <div className="space-y-4 p-4 rounded-lg bg-muted/50 border">
                  <Field>
                    <FieldLabel className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Max. Jogadores: {config.maxJogadores}
                    </FieldLabel>
                    <Slider
                      value={[config.maxJogadores]}
                      onValueChange={([v]) => setConfig({ ...config, maxJogadores: v })}
                      min={2}
                      max={12}
                      step={1}
                    />
                  </Field>

                  <Field>
                    <FieldLabel className="flex items-center gap-2">
                      <Hash className="w-4 h-4" />
                      Numero de Rodadas: {config.numeroRodadas}
                    </FieldLabel>
                    <Slider
                      value={[config.numeroRodadas]}
                      onValueChange={([v]) => setConfig({ ...config, numeroRodadas: v })}
                      min={3}
                      max={10}
                      step={1}
                    />
                  </Field>

                  <Field>
                    <FieldLabel className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Tempo por Rodada: {config.tempoPorRodada}s
                    </FieldLabel>
                    <Slider
                      value={[config.tempoPorRodada]}
                      onValueChange={([v]) => setConfig({ ...config, tempoPorRodada: v })}
                      min={30}
                      max={180}
                      step={10}
                    />
                  </Field>

                  <Field>
                    <FieldLabel className="flex items-center gap-2">
                      <Palette className="w-4 h-4" />
                      Dificuldade
                    </FieldLabel>
                    <Select
                      value={config.dificuldade}
                      onValueChange={(v) => setConfig({ ...config, dificuldade: v as ConfiguracaoSala['dificuldade'] })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="facil">Facil</SelectItem>
                        <SelectItem value="medio">Medio</SelectItem>
                        <SelectItem value="dificil">Dificil</SelectItem>
                        <SelectItem value="misto">Misto</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
              )}

              <Button
                size="lg"
                className="w-full gap-2 text-lg h-12"
                onClick={handleCriarSala}
                disabled={!nome.trim()}
              >
                <Play className="w-5 h-5" />
                Criar Nova Sala
              </Button>
            </TabsContent>

            <TabsContent value="entrar" className="mt-4 space-y-4">
              <Field>
                <FieldLabel>Codigo da Sala</FieldLabel>
                <Input
                  placeholder="Ex: ABC123"
                  value={codigoSala}
                  onChange={(e) => setCodigoSala(e.target.value.toUpperCase())}
                  maxLength={6}
                  className="text-center font-mono text-lg tracking-widest uppercase"
                />
                <FieldDescription>
                  Digite o codigo de 6 caracteres compartilhado pelo host
                </FieldDescription>
              </Field>

              <Button
                size="lg"
                className="w-full gap-2 text-lg h-12"
                onClick={handleEntrarSala}
                disabled={!nome.trim() || codigoSala.length !== 6}
              >
                <LogIn className="w-5 h-5" />
                Entrar na Sala
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Rodape */}
      <p className="mt-6 text-sm text-muted-foreground text-center">
        Jogue com amigos! Minimo de 2 jogadores para comecar.
      </p>
    </main>
  );
}
