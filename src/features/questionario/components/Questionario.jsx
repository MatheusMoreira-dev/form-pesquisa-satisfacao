import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireSubmit,
  QuestionnaireTitle,
  QuestionnaireProgress,
  QuestionnaireInput,
} from "@/components/ui/questionnaire";

import { Spinner } from "@/components/ui/spinner";

import { QuestionnaireData } from "@/features/questionario/QuestionnaireData";
import { enviarRespostas } from "../services/questionarioService";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/toast";
import { useState } from "react";
import { enviarParaPlanilha } from "@/services/planilha";

export function Questionario({ cliente }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [ultimaPagina, setUltimaPagina] = useState();
  const [elogio, setElogio] = useState("");

  const mensagensErro = {
    single: "Escolha uma opção válida!",
    multiple: "Selecione pelo menos uma opção!",
  };

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const response = {};

    for (const question of QuestionnaireData.questions.slice(0, -1)) {
      if (question.type === "multiple") {
        response[question.name] = formData.getAll(question.name).join(", ");
      } else {
        response[question.name] = formData.get(question.name);
      }
    }

    const payload = {
      numeroCarteirinha: cliente?.numeroCarteirinha,
      nomeCompleto: cliente?.nomeCompleto,
      respostas: {
        ...response,
        elogio,
      },
    };

    try {
      setLoading(true);
      await enviarRespostas(payload);
      await enviarParaPlanilha([
        payload.numeroCarteirinha,
        payload.nomeCompleto,
        ...Object.values(payload.respostas),
      ]);

      setLoading(false);
      navigate("/pesquisa-respondida");
      console.log(payload);
    } catch (err) {
      setLoading(false);
      navigate("/");
      console.log(err);

      toast.add({
        title: "Erro no envio",
        description:
          "Não é possível responder a pesquisa com esse número de cartão Unimed",
        type: "error",
        priority: "high",
        timeout: 3000,
      });
    }
  }

  return (
    <Questionnaire
      className="flex min-h-0 flex-1 flex-col"
      items={QuestionnaireData.questions}
      onItemChange={(item) => {
        setUltimaPagina(item === QuestionnaireData.questions.at(-1)?.name);
      }}
      onSubmit={handleSubmit}
    >
      <QuestionnaireProgress
        className="w-full"
        render={(props, state) => (
          <div {...props}>
            <div className="mb-0.5 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: state.total }, (_, index) => (
                <span
                  key={index}
                  className={
                    index < state.current
                      ? "h-1.5 flex-1 rounded-full bg-primary"
                      : "h-1.5 flex-1 rounded-full bg-muted"
                  }
                />
              ))}
            </div>
          </div>
        )}
      />

      {QuestionnaireData.questions.slice(0, -1).map((question, i) => (
        <QuestionnaireItem
          className="
                  data-active:animate-in
                  data-active:fade-in-0
                  data-active:slide-in-from-bottom-2
                  data-active:duration-300
                  motion-reduce:animate-none
                "
          key={question.id}
          name={question.name}
          required={question.required}
          multiple={question.type === "multiple"}
        >
          <QuestionnaireTitle>{question.question}</QuestionnaireTitle>

          {question.description && (
            <QuestionnaireDescription>
              {question.description}
            </QuestionnaireDescription>
          )}

          {question.type === "single" || question.type === "multiple" ? (
            <QuestionnaireChoices>
              {question.options.map((option) => (
                <QuestionnaireChoice key={option} value={option}>
                  {option}
                </QuestionnaireChoice>
              ))}

              {question.input && (
                <QuestionnaireInput
                  aria-label={question.input.label}
                  placeholder={question.input.placeholder}
                />
              )}
            </QuestionnaireChoices>
          ) : (
            <QuestionnaireInput
              required={question.required}
              aria-label={question.question}
            />
          )}

          <QuestionnaireError>
            {question.required &&
              (mensagensErro[question.type] ?? "Informe um valor válido!")}
          </QuestionnaireError>
        </QuestionnaireItem>
      ))}

      {ultimaPagina && (
        <div>
          <h1 className="font-heading text-base font-semibold text-pretty">
            Deixe aqui um elogio, sugestão ou algo que possamos melhorar
          </h1>
          <p className="text-xs text-pretty text-muted-foreground mb-5">
            (Opcional)
          </p>
          <textarea
            value={elogio}
            onChange={(event) => setElogio(event.target.value)}
            className="min-h-48 w-full resize-none rounded-2xl border border-input bg-input/30 px-3 py-2 text-sm"
          />
        </div>
      )}

      <QuestionnaireActions className="shrink-0 flex items-center w-full">
        <QuestionnairePrevious className="flex-1" disabled={loading}>
          Anterior
        </QuestionnairePrevious>

        <QuestionnaireNext className="flex-1">Próxima</QuestionnaireNext>

        <QuestionnaireSubmit className="flex-2" disabled={loading}>
          {!loading ? "Enviar resposta" : <Spinner />}
        </QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>
  );
}

export default Questionario;
