import { describe,it,expect } from 'vitest';
import { bookingSchema,saoDate,whatsappLink } from '@/lib/seven/schema';
const valid={style_id:'11111111-1111-4111-8111-111111111111',artist_id:'22222222-2222-4222-8222-222222222222',starts_at:'2026-12-01T12:00:00Z',name:'Cliente de teste',whatsapp:'61984393142',email:'teste@example.com',idea:'Uma composição ornamental',size:'10 cm',body_area:'Braço',privacy_accepted:true,adult_confirmed:true};
describe('Regras de solicitação Seven Tattoo',()=>{
 it('aceita dados válidos de uma solicitação',()=>expect(bookingSchema.safeParse(valid).success).toBe(true));
 it('exige aceite de privacidade',()=>expect(bookingSchema.safeParse({...valid,privacy_accepted:false}).success).toBe(false));
 it('exige confirmação de maioridade',()=>expect(bookingSchema.safeParse({...valid,adult_confirmed:false}).success).toBe(false));
 it('mantém 29/11 no horário de São Paulo até 02:59 UTC de 30/11',()=>expect(saoDate('2026-11-30T02:59:59Z')).toBe('2026-11-29'));
 it('muda o dia à meia-noite de São Paulo',()=>expect(saoDate('2026-11-30T03:00:00Z')).toBe('2026-11-30'));
 it('direciona WhatsApp para o número oficial 5561984393142',()=>expect(new URL(whatsappLink('5561984393142')).pathname).toBe('/5561984393142'));
 it('preserva respostas da enquete no agendamento',()=>expect(bookingSchema.parse({...valid,quiz_answers:{tamanho:'Média',regiao:'Braço'}}).quiz_answers).toEqual({tamanho:'Média',regiao:'Braço'}));
});
