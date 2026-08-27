<?php
/**
 * WooCommerce integration — wrappers, loop grid tweaks, cart fragments and
 * general theme tweaks so the shop matches the design system. The product
 * loop card itself lives in the template override
 * `woocommerce/content-product.php`; this file only adjusts chrome, columns
 * and fragments.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Bail gracefully if WooCommerce is not active — none of the hooks below are
 * safe to register without wc_*() functions available.
 */
if ( ! function_exists( 'WC' ) ) {
	return;
}

/*
 * Chrome (header/footer/<main>/container/breadcrumb) is provided by the
 * woocommerce.php template wrapper, so WooCommerce's own wrapper output and
 * default breadcrumbs are removed to avoid double markup.
 */
remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );
remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );

/**
 * Grid: columns + products per page.
 */
add_filter( 'loop_shop_columns', fn() => 4 );

add_filter(
	'loop_shop_per_page',
	function () {
		return 12;
	}
);

/**
 * Keep the loop grid class on the <ul> the Woo template prints.
 */
add_filter(
	'woocommerce_product_loop_start',
	function ( $html ) {
		return preg_replace(
			'/class="([^"]*)products([^"]*)"/',
			'class="$1products product-grid columns-4$2"',
			$html
		);
	}
);

/**
 * Live cart fragment: keep the header bag bubble count in sync.
 *
 * @param array $fragments Existing fragments.
 * @return array
 */
function cbz_cart_count_fragment( $fragments ) {
	$count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
	ob_start();
	?>
	<span class="count-bubble" data-cart-count data-count="<?php echo esc_attr( $count ); ?>"><?php echo esc_html( $count ); ?></span>
	<?php
	$fragments['span[data-cart-count]'] = ob_get_clean();
	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'cbz_cart_count_fragment' );

/**
 * Related products heading copy.
 */
add_filter(
	'woocommerce_product_related_products_heading',
	function () {
		return __( 'You May Also Love', 'crowned-by-zohbug-wp' );
	}
);

/*
 * Branded quantity stepper: wrap the number input with +/- controls on both
 * the single-product form and the cart. The inputs stay native (WC reads
 * them normally) so there is no template/version drift.
 */
add_action(
	'woocommerce_before_quantity_input_field',
	function () {
		echo '<span class="qty-stepper"><button type="button" class="qty-stepper__btn qty-stepper__minus" aria-label="' . esc_attr__( 'Decrease quantity', 'crowned-by-zohbug-wp' ) . '">−</button>';
	}
);
add_action(
	'woocommerce_after_quantity_input_field',
	function () {
		echo '<button type="button" class="qty-stepper__btn qty-stepper__plus" aria-label="' . esc_attr__( 'Increase quantity', 'crowned-by-zohbug-wp' ) . '">+</button></span>';
	}
);

/**
 * Inline JS to drive the quantity stepper (delegated, works on cart + product).
 */
add_action(
	'wp_footer',
	function () {
		if ( is_admin() || ! function_exists( 'is_woocommerce' ) ) {
			return;
		}
		if ( ! ( is_woocommerce() || is_cart() || is_checkout() ) ) {
			return;
		}
		?>
		<script>
		( function () {
			document.addEventListener( 'click', function ( e ) {
				var btn = e.target.closest( '.qty-stepper__btn' );
				if ( ! btn ) { return; }
				var wrap = btn.closest( '.qty-stepper' );
				if ( ! wrap ) { return; }
				var input = wrap.querySelector( '.qty' );
				if ( ! input ) { return; }
				var step = parseFloat( input.step || 1 );
				var min  = input.min ? parseFloat( input.min ) : 0;
				var max  = input.max ? parseFloat( input.max ) : Infinity;
				var val  = parseFloat( input.value || 0 );
				var next = btn.classList.contains( 'qty-stepper__plus' ) ? val + step : val - step;
				if ( next < min ) { next = min; }
				if ( next > max ) { next = max; }
				input.value = next;
				input.dispatchEvent( new Event( 'change', { bubbles: true } ) );
				var form = input.closest( 'form' );
				if ( form && form.classList.contains( 'woocommerce-cart-form' ) ) {
					var update = form.querySelector( '[name="update_cart"]' );
					if ( update ) { update.removeAttribute( 'disabled' ); }
				}
			} );
		}() );
		</script>
		<?php
	}
);

/*
 * Storefront notices (success / info / error) are themed via the template
 * override woocommerce/notices/notice.php, which wraps the standard
 * .woocommerce-message / .woocommerce-info / .woocommerce-error lists with the
 * .cbz-wc-notice design-system component. The markup keeps WooCommerce's
 * default class names so its dismiss JS keeps working.
 */

/**
 * Small inline script so clicking a notice's dismiss control removes it.
 */
add_action(
	'wp_footer',
	function () {
		if ( is_admin() || ! function_exists( 'is_woocommerce' ) ) {
			return;
		}
		if ( ! ( is_woocommerce() || is_cart() || is_checkout() || is_account_page() ) ) {
			return;
		}
		?>
		<script>
		( function () {
			document.addEventListener( 'click', function ( e ) {
				if ( e.target.closest( '.cbz-wc-notice__close' ) ) {
					var n = e.target.closest( '.cbz-wc-notice' );
					if ( n ) { n.remove(); }
				}
			} );
		}() );
		</script>
		<?php
	}
);
