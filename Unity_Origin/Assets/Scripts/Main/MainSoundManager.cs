using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MainSoundManager : MonoBehaviour
{
    private OpSoundManager sm;

    public AudioClip cursor;
    public AudioClip shoot;
    public AudioClip pause;
    private AudioClip main;

    private AudioSource bgm;
    private AudioSource sfx1;
    private AudioSource sfx2;

    private float plyTime = 0f;

    private void Start()
    {
        sm = GetComponent<OpSoundManager>();

        bgm = transform.GetChild(0).GetComponent<AudioSource>();
        sfx1 = transform.GetChild(1).GetComponent<AudioSource>();
        sfx2 = transform.GetChild(2).GetComponent<AudioSource>();

        main = bgm.clip;
    }

    public void SetSource(bool b)
    {
        sm.PlayClk();

        if (b)
        {
            sfx1.clip = cursor;
            bgm.Pause();
            plyTime = bgm.time;
            bgm.time = 0f;
            bgm.clip = pause;
            bgm.Play();

            return;
        }

        sfx1.clip = shoot;
        bgm.Stop();
        bgm.clip = main;
        bgm.time = plyTime;
        bgm.Play();
    }

    public void PlayShoot()
    {
        if (!sfx2.isPlaying)
            sfx1.Play();
    }
}
