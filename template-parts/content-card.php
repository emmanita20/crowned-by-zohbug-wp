<?php
/**
 * Post card for archives / index loops.
 *
 * @package Crowned_by_Zohbug
 */
?>
<article id="post-<?php the_ID(); ?>" <?php post_class( 'panel post-card reveal' ); ?>>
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
