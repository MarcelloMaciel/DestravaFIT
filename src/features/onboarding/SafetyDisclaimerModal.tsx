import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';

interface SafetyDisclaimerModalProps {
  open: boolean;
  onAccept: () => void;
  /** Quando aberto manualmente via botão de ajuda/sobre */
  readOnlyReview?: boolean;
}

export function SafetyDisclaimerModal({
  open,
  onAccept,
  readOnlyReview = false,
}: SafetyDisclaimerModalProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onAccept}
      dismissible={readOnlyReview}
      title="Aviso educativo e de segurança"
      subtitle="Leia rapidamente antes de treinar"
      footer={
        <Button
          size="lg"
          variant="primary"
          haptic
          onClick={onAccept}
          className="w-full"
        >
          <CheckCircle2 className="h-5 w-5" />
          {readOnlyReview ? 'Fechar aviso' : 'Entendi, começar a treinar'}
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-[var(--warning-text)]">
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0" />
          <p className="text-sm font-medium leading-relaxed">
            O <strong>Academia Blindão</strong> tem caráter exclusivamente{' '}
            <strong>educativo e visual</strong> para ajudar iniciantes a reconhecerem
            exercícios e lembrarem sua execução básica.
          </p>
        </div>

        <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
          <li>
            • Este aplicativo <strong>não substitui</strong> a avaliação nem o
            acompanhamento de um <strong>profissional de Educação Física</strong> ou{' '}
            <strong>médico</strong>.
          </li>
          <li>
            • Comece sempre com cargas leves, priorize a postura e interrompa o
            movimento imediatamente em caso de dor articular, tontura ou desconforto.
          </li>
          <li>
            • Em caso de lesões prévias ou condições de saúde, consulte um especialista
            antes de iniciar treinos de força.
          </li>
        </ul>
      </div>
    </BottomSheet>
  );
}
