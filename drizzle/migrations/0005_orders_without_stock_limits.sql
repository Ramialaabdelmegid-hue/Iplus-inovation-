CREATE OR REPLACE FUNCTION public.enforce_order_item()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE p public.products; o_shop uuid;
BEGIN
  IF NEW.quantity IS NULL OR NEW.quantity < 1 OR NEW.quantity > 50 THEN RAISE EXCEPTION 'Quantité invalide'; END IF;
  SELECT shop_id INTO o_shop FROM public.orders WHERE id = NEW.order_id;
  IF o_shop IS NULL THEN RAISE EXCEPTION 'Commande introuvable'; END IF;
  SELECT * INTO p FROM public.products WHERE id = NEW.product_id FOR UPDATE;
  IF p.id IS NULL THEN RAISE EXCEPTION 'Produit introuvable'; END IF;
  IF p.shop_id <> o_shop THEN RAISE EXCEPTION 'Produit d''une autre boutique'; END IF;
  IF p.is_available = false THEN RAISE EXCEPTION 'Produit indisponible : %', p.name; END IF;
  IF NEW.unit_price IS NOT NULL AND NEW.unit_price <> p.price THEN RAISE EXCEPTION 'Le prix de « % » a changé, actualise la page', p.name; END IF;
  NEW.unit_price := p.price;
  NEW.product_name := CASE WHEN coalesce(trim(p.brand), '') = '' THEN p.name ELSE p.name || ' ' || trim(p.brand) END;
  RETURN NEW;
END;
$function$;
CREATE OR REPLACE FUNCTION public.decrement_stock_on_confirm()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  RETURN NEW;
END;
$function$;
COMMENT ON COLUMN public.products.stock IS 'DEPRECATED: retained for historical data; orders no longer check or decrement stock.';