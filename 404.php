<?php
/**
 * 404 template.
 *
 * @package Crowned_by_Zohbug
 */

get_header();
?>

<main id="main" class="site-main">
	<section class="section">
		<div class="container container--narrow" style="text-align:center;">
			<div class="empty-state" style="padding-block:3rem;">
				<div class="empty-state__icon" style="width:96px;height:96px;">
					<?php echo cbz_icon( 'crown', 56 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
				<p class="eyebrow centered"><?php esc_html_e( 'Error 404', 'crowned-by-zohbug-wp' ); ?></p>
				<h3><?php esc_html_e( 'This crown seems to have left the court.', 'crowned-by-zohbug-wp' ); ?></h3>
				<p><?php esc_html_e( 'The page you\'re looking for may have moved or sold out. Let\'s get you back to something beautiful.', 'crowned-by-zohbug-wp' ); ?></p>
				<div class="cluster cluster--center mt-lg">
					<a class="btn btn--gold" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Back Home', 'crowned-by-zohbug-wp' ); ?></a>
					<?php if ( function_exists( 'wc_get_page_permalink' ) ) : ?>
						<a class="btn btn--dark" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'Shop the Collection', 'crowned-by-zohbug-wp' ); ?></a>
					<?php endif; ?>
				</div>
				<div class="mt-2xl" style="max-width:440px;margin-inline:auto;">
					<?php get_search_form(); ?>
				</div>
			</div>
		</div>
	</section>
</main>

<?php
get_footer();
