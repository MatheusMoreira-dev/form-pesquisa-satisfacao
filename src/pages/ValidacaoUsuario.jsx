import FormCarteirinha from "@/features/validacaoCarteirinha/components/FormCarteirinha";

function ValidacaoUsuario() {
  return (
    <div className="delay-100 animate-in fade-in slide-in-from-bottom-8 duration-500">
      <p className="text-sm text-muted-foreground mb-5">
        Esta pesquisa tem como objetivo conhecer sua experiência com os serviços
        de terapia da Unimed Cariri. Reserve um momento para responder com calma
        e atenção. Sua participação é muito importante e contribuirá para
        aprimorarmos nossos serviços e oferecer um cuidado cada vez melhor.
      </p>

      <FormCarteirinha />
    </div>
  );
}

export default ValidacaoUsuario;
