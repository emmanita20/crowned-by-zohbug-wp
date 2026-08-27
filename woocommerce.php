<?php
/**
 * WooCommerce page wrapper. All WooCommerce content (shop, product, cart,
 * checkout, account) renders between the theme header/footer. The hooks in
 * inc/woocommerce.php supply the breadcrumb + container chrome.
 *
 * @package Crowned_by_Zohbug
 */

get_header();
?>

<main id="main" class="site-main woocommerce-main">
	<?php
	if ( function_exists( 'woocommerce_content' ) ) {
		woocommerce_content();
	} else {
		// Fallback if the woocommerce_content() function is unavailable.
		while ( have_posts() ) {
			the_post();
			the_content();
		}
	}
	?>
</main>

<?php
get_footer();
