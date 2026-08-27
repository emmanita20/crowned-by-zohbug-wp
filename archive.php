<?php
/**
 * Archive template (generic; WooCommerce loads its own templates via the
 * woocommerce.php wrapper).
 *
 * @package Crowned_by_Zohbug
 */

get_header();
?>

<main id="main" class="site-main">
	<section class="page-band">
		<div class="container">
			<?php cbz_breadcrumb(); ?>
			<p class="eyebrow"><?php esc_html_e( 'The Journal', 'crowned-by-zohbug-wp' ); ?></p>
			<h1><?php the_archive_title(); ?></h1>
			<?php the_archive_description( '<p>', '</p>' ); ?>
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
					<div class="empty-state__icon"><?php echo cbz_icon( 'crown', 40 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
					<h3><?php esc_html_e( 'Nothing found', 'crowned-by-zohbug-wp' ); ?></h3>
					<p><?php esc_html_e( 'Try a different archive or browse the shop.', 'crowned-by-zohbug-wp' ); ?></p>
				</div>
			<?php endif; ?>
		</div>
	</section>
</main>

<?php
get_footer();
