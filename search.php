<?php
/**
 * Search results template.
 *
 * @package Crowned_by_Zohbug
 */

get_header();
?>

<main id="main" class="site-main">
	<section class="page-band">
		<div class="container">
			<?php cbz_breadcrumb(); ?>
			<p class="eyebrow"><?php esc_html_e( 'Search', 'crowned-by-zohbug-wp' ); ?></p>
			<h1>
				<?php
				/* translators: %s: search query. */
				printf( esc_html__( 'Results for “%s”', 'crowned-by-zohbug-wp' ), '<span>' . esc_html( get_search_query() ) . '</span>' );
				?>
			</h1>
		</div>
	</section>

	<section class="section section--tight">
		<div class="container">
			<?php if ( have_posts() ) : ?>
				<div class="post-grid">
					<?php
					while ( have_posts() ) :
						the_post();
						get_template_part( 'template-parts/content', 'card' );
					endwhile;
					?>
				</div>
				<div class="pagination">
					<?php
					the_posts_pagination(
						array(
							'prev_text' => '&lsaquo;',
							'next_text' => '&rsaquo;',
						)
					);
					?>
				</div>
			<?php else : ?>
				<div class="empty-state">
					<div class="empty-state__icon"><?php echo cbz_icon( 'search', 40 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
					<h3><?php esc_html_e( 'No results found', 'crowned-by-zohbug-wp' ); ?></h3>
					<p><?php esc_html_e( 'Try a different search, or browse our crowns instead.', 'crowned-by-zohbug-wp' ); ?></p>
					<?php if ( function_exists( 'wc_get_page_permalink' ) ) : ?>
						<a class="btn btn--gold btn--sm" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'Shop the Collection', 'crowned-by-zohbug-wp' ); ?></a>
					<?php endif; ?>
				</div>
				<div class="mt-2xl" style="max-width:520px;margin-inline:auto;">
					<?php get_search_form(); ?>
				</div>
			<?php endif; ?>
		</div>
	</section>
</main>

<?php
get_footer();
