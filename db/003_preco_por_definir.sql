-- Um produto pode estar na loja antes de o ginásio definir o preço. Sem preço, não se compra.
alter table products alter column price_kz drop not null;
