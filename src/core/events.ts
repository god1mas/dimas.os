export type DomainEvent = { type: string; entityId: string };
export function emit(type: string, entityId: string) {
  window.dispatchEvent(new CustomEvent<DomainEvent>('dimas:interaction', { detail: { type, entityId } }));
}
