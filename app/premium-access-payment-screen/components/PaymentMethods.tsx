'use client';

import React from 'react';
import { Building2, CheckCircle2, Clock, Copy, Check, Globe2, Smartphone } from 'lucide-react';
import { PAYMENT_METHODS, type PaymentMethod } from '@/lib/premium';

interface PaymentMethodsProps {
  selected: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
  copiedField: string | null;
  onCopy: (value: string, fieldId: string) => void;
}

export default function PaymentMethods({
  selected,
  onSelect,
  copiedField,
  onCopy,
}: PaymentMethodsProps) {
  return (
    <div className="space-y-3">
      {PAYMENT_METHODS.map((method) => {
        const isSelected = selected === method.id;
        const MethodIcon = method.id === 'paypal'
          ? Globe2
          : method.id === 'express' || method.id === 'unitel'
            ? Smartphone
            : Building2;
        return (
          <div
            key={method.id}
            onClick={() => onSelect(method.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect(method.id);
              }
            }}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            className={`w-full text-left border rounded-xl p-4 transition-all ${
              isSelected
                ? 'border-primary bg-primary/5 shadow-sm'
                : 'border-border bg-card hover:border-primary/50 hover:bg-muted/50'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <MethodIcon size={19} strokeWidth={1.8} />
                </span>
                <div>
                  <p className="font-700 text-foreground text-sm">{method.name}</p>
                  {method.badge && (
                    <span
                      className={`text-xs font-600 ${
                        method.isInstant ? 'text-green-600' : 'text-amber-600'
                      }`}
                    >
                      {method.badge}
                    </span>
                  )}
                </div>
              </div>
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  isSelected
                    ? 'border-primary bg-primary'
                    : 'border-muted-foreground/30'
                }`}
              >
                {isSelected && <CheckCircle2 size={14} className="text-white" />}
              </div>
            </div>

            {/* Details */}
            <div className="space-y-1.5 ml-11">
              {method.details.map((detail, i) => {
                const [label, value] = detail.split(': ');
                const fieldId = `${method.id}-${i}`;
                return (
                  <div
                    key={fieldId}
                    className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-600 text-muted-foreground uppercase tracking-wider">
                        {label}
                      </p>
                      <p className="text-sm font-600 text-foreground font-mono truncate">
                        {value}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCopy(value, fieldId);
                      }}
                      className={`ml-2 p-1.5 rounded-lg transition-all flex-shrink-0 ${
                        copiedField === fieldId
                          ? 'bg-green-100 text-green-600'
                          : 'hover:bg-border text-muted-foreground hover:text-foreground'
                      }`}
                      aria-label={`Copiar ${label}`}
                    >
                      {copiedField === fieldId ? <Check size={13} /> : <Copy size={13} />}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Timing info */}
            <div className="mt-3 ml-11 flex items-center gap-1.5">
              <Clock size={12} className={method.isInstant ? 'text-green-500' : 'text-amber-500'} />
              <span
                className={`text-xs font-500 ${
                  method.isInstant ? 'text-green-600' : 'text-amber-600'
                }`}
              >
                {method.isInstant
                  ? 'Confirme o prazo junto da instituição financeira'
                  : 'O prazo de confirmação depende dos bancos envolvidos'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
