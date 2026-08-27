<?php
/**
 * The main template file (blog / posts fallback).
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
			<h1><?php is_front_page() ? bloginfo( 'name' ) : single_post_title( '', false ); ?></h1>
			<p><?php esc_html_e( 'Wig care notes, styling ideas and stories from the atelier.', 'crowned-by-zohbug-wp' ); ?></p>
		</div>
	</section>

	<section class="section section--tight">
		<div class="container">
			<?php if ( have_posts() ) : ?>
				<div class="post-grid">
					<?php
					while ( have_posts() ) :
						the_post();
						?>
						<article id="post-<?php the_ID(); ?>" <?php post_class( 'panel post-card' ); ?>>
							<?php if ( has_post_thumbnail() ) : ?>
								<a class="post-card__media media media--wide" href="<?php the_permalink(); ?>">
									<?php the_post_thumbnail( 'cbz-card' ); ?>
								</a>
							<?php endif; ?>
							<div class="post-card__body">
								<p class="eyebrow"><?php echo esc_html( get_the_date() ); ?></p>
								<h2 class="post-card__title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
								<p><?php echo esc_html( wp_trim_words( get_the_excerpt(), 24 ) ); ?></p>
								<a class="link-more" href="<?php the_permalink(); ?>"><?php esc_html_e( 'Read more', 'crowned-by-zohbug-wp' ); ?></a>
							</div>
						</article>
					<?php endwhile; ?>
				</div>

				<div class="pagination">
					<?php
					the_posts_pagination(
						array(
							'prev_text' => '&lsaquo;',
							'next_text' => '&rsaquo;',
							'mid_size'  => 1,
						)
					);
					?>
				</div>
			<?php else : ?>
				<div class="empty-state">
					<div class="empty-state__icon"><?php echo cbz_icon( 'crown', 40 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
					<h3><?php esc_html_e( 'Nothing here yet.', 'crowned-by-zohbug-wp' ); ?></h3>
					<p><?php esc_html_e( 'The journal is coming soon — check back for crown care notes and styling stories.', 'crowned-by-zohbug-wp' ); ?></p>
				</div>
			<?php endif; ?>
		</div>
	</section>
</main>

<?php
get_footer();
