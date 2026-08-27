<?php
/**
 * Comments template.
 *
 * @package Crowned_by_Zohbug
 */

if ( post_password_required() ) {
	return;
}
?>

<section id="comments" class="comments-area mt-2xl">
	<?php if ( have_comments() ) : ?>
		<h2 class="comments-title h3-style">
			<?php
			$count = get_comments_number();
			printf(
				/* translators: %s: comment count. */
				esc_html( _n( '%s Review', '%s Reviews', $count, 'crowned-by-zohbug-wp' ) ),
				esc_html( number_format_i18n( $count ) )
			);
			?>
		</h2>

		<ol class="comment-list">
			<?php
			wp_list_comments(
				array(
					'style'      => 'ol',
					'short_ping' => true,
					'avatar_size' => 48,
				)
			);
			?>
		</ol>

		<?php the_comments_pagination(); ?>
	<?php endif; ?>

	<?php
	comment_form(
		array(
			'class_form'    => 'comment-form panel',
			'title_reply'   => esc_html__( 'Leave a Review', 'crowned-by-zohbug-wp' ),
			'class_submit'  => 'btn btn--gold',
			'comment_field' => '<div class="field"><label class="field__label" for="comment">' . esc_html__( 'Your review', 'crowned-by-zohbug-wp' ) . '</label><textarea class="form-textarea" id="comment" name="comment" rows="5" required></textarea></div>',
		)
	);
	?>
</section>
